export const saltRounds = 10;

export const serviceType = {
  trackerColly: 0, // 트래커 콜리
};

export const verifyCodePurpose = {
  signup: 0, // 회원가입
  login: 1, // 로그인
};

export const emptySuccessResponse = {
  message: 'success',
};

export const emailTemplate = {
  login: 'login',
  signup: 'signup',
  resetPassword: 'resetPassword',
};

export const emailState = {
  pending: 0, // 대기
  sent: 1, // 발송 완료
  failed: 2, // 발송 실패
};

export const genderType = {
  none: 0,
  male: 1,
  female: 2,
};

export const workspaceUserRole = {
  superLeader: 1, // 슈퍼 리더
  leader: 2, // 리더
  member: 3, // 멤버
  applicant: 4, // 지원자
  waiting: 5, // 대기
};
