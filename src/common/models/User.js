import Sequelize from 'sequelize';

export default (sequelize) => {
  class User extends Sequelize.Model {
    static associate(_models) {}
  }
  User.init(
    {
      email: {
        type: Sequelize.DataTypes.STRING,
        allowNull: false,
        unique: true, // 이메일은 고유해야 함
        validate: {
          isEmail: true, // 이메일 형식 검증
        },
      },
      lastLoginAt: Sequelize.DataTypes.DATE, // 마지막 로그인 시간
      isLocationCollectionAllowed: Sequelize.DataTypes.BOOLEAN, // 위치 정보 수집 허용 여부
      isEventBenefitsConsent: Sequelize.DataTypes.BOOLEAN, // 이벤트 혜택 동의
      serialNumber: Sequelize.DataTypes.STRING, // 고유 시리얼 번호
      name: Sequelize.DataTypes.STRING, // 이름
      birth: Sequelize.DataTypes.DATEONLY, // 생년월일
      gender: Sequelize.DataTypes.INTEGER, // 성별 (0: 선택안함, 1: 남성, 2: 여성)
      address: Sequelize.DataTypes.STRING, // 주소
      addressDetail: Sequelize.DataTypes.STRING, // 상세 주소
      currentWorkspaceId: Sequelize.DataTypes.INTEGER, // 현재 근무 회사
      signature: Sequelize.DataTypes.TEXT, // 서명 이미지 URL
      isOnboarded: {
        type: Sequelize.DataTypes.BOOLEAN,
        defaultValue: false, // 기본값은 false
        allowNull: false,
      },
      avatarImg: Sequelize.DataTypes.JSON, // 아바타 이미지 URL
      language: Sequelize.DataTypes.STRING, // 언어 설정
      phoneNumber: Sequelize.DataTypes.STRING, // 전화번호
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      paranoid: true,
    },
  );
  return User;
};
