/**
 * @swagger
 * /my/profile:
 *   get:
 *     tags:
 *       - my
 *     summary: 내 프로필 정보 조회
 *     description: 로그인한 사용자의 프로필 정보를 조회합니다.
 *     responses:
 *       '200':
 *         description: 성공
 */
export const profile = async (req, res) => {
  const { user } = req;

  res.send(user);
};
