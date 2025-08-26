import _ from 'lodash';
import config from 'config';
import {
  S3Client,
  HeadObjectCommand,
  NotFound,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectsCommand,
  CopyObjectCommand,
} from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import logger from '../logger.js';

// s3 디스크 업로드 합침
export default class CommonUploader {
  constructor(destination, options) {
    this.destination = destination;
    if (config.uploader.useS3) {
      logger.info('init-s3-uploader', {
        destination,
        options: _.omit(
          options,
          'awsSecretAccessKey',
          'signedUrl.cloudFront.privateKey',
        ),
      });
      this.bucketName = options.bucketName;
      this.internalUploader = new S3Client({
        region: options.region,
        credentials: {
          accessKeyId: options.awsAccessKeyId,
          secretAccessKey: options.awsSecretAccessKey,
        },
      });
    }
  }

  // 다운로드
  async download(res, downloadFile) {
    // XSS 공격을 막기 위해 CSP 설정
    res.set('Content-Security-Policy', 'script-src ;');

    if (config.uploader.useS3) {
      res.attachment(downloadFile.originFileName);
      const item = await this.internalUploader.send(
        new GetObjectCommand({
          Bucket: this.bucketName,
          Key: downloadFile.savedFileName,
        }),
      );
      item.Body.pipe(res);
    } else {
      res.download(
        path.join(this.destination, downloadFile.savedFileName),
        downloadFile.originFileName,
      );
    }
  }

  async copyFile(savedFileName) {
    if (config.uploader.useS3) {
      await this.internalUploader.send(
        new CopyObjectCommand({
          Bucket: this.bucketName,
          CopySource: `${this.bucketName}/${savedFileName}`,
          Key: `${savedFileName}-copy`,
        }),
      );
      return `${savedFileName}-copy`;
    }

    try {
      fs.copyFileSync(
        path.join(this.destination, savedFileName),
        path.join(this.destination, `${savedFileName}-copy`),
      );
      return `${savedFileName}-copy`;
    } catch (err) {
      return null;
    }
  }

  // 파일 체크
  async checkFileExists(fileInfo) {
    if (config.uploader.useS3) {
      try {
        await this.internalUploader.send(
          new HeadObjectCommand({
            Bucket: this.bucketName,
            Key: fileInfo.savedFileName,
          }),
        );
      } catch (err) {
        if (err instanceof NotFound) {
          logger.warn('s3-uploaded-file-not-found', {
            s3bucketName: this.bucketName,
            fileName: fileInfo.savedFileName,
          });
          return false;
        }
        throw err;
      }
      return true;
    }
    try {
      const filePath = path.join(this.destination, fileInfo.savedFileName);
      return fs.existsSync(filePath);
    } catch (err) {
      return false;
    }
  }

  // 스트리밍
  async streamImage(res, downloadFile) {
    // XSS 공격을 막기 위해 CSP 설정
    res.set('Content-Security-Policy', 'script-src ;');

    if (config.uploader.useS3) {
      try {
        const item = await this.internalUploader.send(
          new GetObjectCommand({
            Bucket: this.bucketName,
            Key: downloadFile.savedFileName,
          }),
        );
        item.Body.pipe(res);
      } catch (err) {
        logger.error('s3-uploader-stream-image-error', {
          err,
          downloadFile,
          stack: new Error().stack,
        });
        throw err;
      }
    } else {
      const options = {
        root: path.resolve(this.destination),
        dotfiles: 'deny',
      };
      res.sendFile(downloadFile.savedFileName, options);
    }
  }

  // 이미지
  async getImage(fileName) {
    if (config.uploader.useS3) {
      const item = await this.internalUploader.send(
        new GetObjectCommand({
          Bucket: this.bucketName,
          Key: fileName,
        }),
      );
      return item.Body.transformToByteArray();
    }
    return fs.readFileSync(path.join(this.destination, fileName));
  }

  // 파일 삭제
  // s3 경우 저장된 파일명이 key 값이다.
  async removeFiles(files) {
    if (config.uploader.useS3) {
      logger.info('s3-uploader-remove-files', {
        files,
        stack: new Error().stack,
      });

      if (!files || !Array.isArray(files) || files.length === 0) {
        return;
      }

      await this.internalUploader.send(
        new DeleteObjectsCommand({
          Bucket: this.bucketName,
          Delete: {
            Objects: files.map((eachFile) => ({ Key: eachFile.savedFileName })),
          },
        }),
      );
    } else {
      logger.info('disk-uploader-remove-files', {
        files,
        stack: new Error().stack,
      });

      if (files) {
        files.forEach((eachFile) => {
          const eachFilePath = path.join(
            this.destination,
            eachFile.savedFileName,
          );
          if (fs.existsSync(eachFilePath)) fs.unlinkSync(eachFilePath);
        });
      }
    }
  }

  // s3 일 경우 서버에 있는 파일을 s3 로 업로드 시켜야 한다.
  // 서버 저장일 경우는 해당 없음
  async upload(files) {
    if (config.uploader.useS3) {
      logger.info('s3-uploader-upload', files);

      if (!files) {
        return [];
      }

      const localFilePaths = await Promise.all(
        files.map(async (eachFile) => {
          const localTempFilePath = path.join(
            this.destination,
            eachFile.filename,
          );
          const fileBuffer = fs.readFileSync(localTempFilePath);
          await this.internalUploader.send(
            new PutObjectCommand({
              Bucket: this.bucketName,
              Key: eachFile.filename,
              Body: fileBuffer,
            }),
          );
          return localTempFilePath;
        }),
      );

      return localFilePaths;
    }
    return [];
  }

  // s3 일 경우 서버에 있는 파일을 s3 로 업로드 시켜야 한다.
  // 서버 저장일 경우는 해당 없음
  async uploadFile(filePath, fileName, Key) {
    if (!config.uploader.useS3 || !fileName || !filePath) {
      return null;
    }

    const fullFilePath = path.join(filePath, fileName);
    const fileBuffer = fs.readFileSync(fullFilePath);
    logger.info('s3-uploader-upload', fileName);

    const result = await this.internalUploader.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key,
        Body: fileBuffer,
      }),
    );
    return result;
  }

  // s3 일 경우 s3 에 올라가 있으니 서버에 있는 파일을 삭제시켜줘야 한다.
  // 삭제 안해줘도 무방하긴 함
  // 서버 저장일 경우는 해당 없음
  static removeUploadedFiles(filePaths) {
    if (config.uploader.useS3) {
      logger.info('s3-uploader-remove-uploaded-files', filePaths);

      filePaths.forEach((eachFilePath) => {
        fs.unlinkSync(eachFilePath);
      });
    } else {
      logger.info('disk-uploader-remove-uploaded-files', filePaths);
    }
  }
}
