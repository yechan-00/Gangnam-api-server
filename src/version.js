import fs from 'fs';

const versionFilePath = './version.json';

function readVersion() {
  try {
    if (!fs.existsSync(versionFilePath)) {
      return { sha: '(no-version)', tag: '(no-version)' };
    }

    const version = JSON.parse(fs.readFileSync(versionFilePath));
    return {
      sha: version.sha || '(no-field)',
      tag: version.tag || '(no-field)',
    };
  } catch (err) {
    return { sha: '(error)', tag: '(error)', err: err.toString() };
  }
}

// 함수 호출 결과를 export
export default readVersion();
