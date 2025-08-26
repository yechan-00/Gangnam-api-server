import multer from 'multer';
import config from 'config';
import { v4 as uuid } from 'uuid';
import path from 'path';

import { ErrClass, ErrInfo } from '../err.js';
import CommonUploader from './commonUploader.js';

const fileInfoConfig = config.uploader.fileInfo;
const diskStorageIdm = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, fileInfoConfig.destination);
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${uuid()}${extension}`);
  },
});

const deniedExtRegExps = fileInfoConfig.deniedExt.map(
  (eachExt) => new RegExp(eachExt),
);

export const uploadFile = multer({
  storage: diskStorageIdm,
  limits: fileInfoConfig.limits,
  fileFilter: (_req, file, cb) => {
    const foundInDeiedFiles = deniedExtRegExps.some((eachExtRegExp, _index) =>
      eachExtRegExp.test(path.extname(file.originalname)),
    );

    if (foundInDeiedFiles) {
      cb(new ErrClass(ErrInfo.FileExtNotAllowed));
    } else {
      cb(null, true);
    }
  },
});

export const uploadImage = multer({
  storage: diskStorageIdm,
  limits: fileInfoConfig.limits,
  fileFilter: (_req, file, cb) => {
    if (fileInfoConfig.imageExt.includes(path.extname(file.originalname))) {
      cb(new ErrClass(ErrInfo.FileExtNotAllowed));
    } else {
      cb(null, true);
    }
  },
});

const uploader = new CommonUploader(
  fileInfoConfig.destination,
  config.uploader.s3,
);

export default uploader;
