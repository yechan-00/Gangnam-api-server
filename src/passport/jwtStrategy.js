import config from 'config';
import passport from 'passport';
import passportJWT from 'passport-jwt';
import models from '../db.js';
import { ErrClass, ErrInfo } from '../err.js';

const ExtractJWT = passportJWT.ExtractJwt;
const JWTStrategy = passportJWT.Strategy;

export const jwtStrategy = () => {
  passport.use(
    'jwt',
    new JWTStrategy(
      {
        jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
        secretOrKey: config.JWT.JWT_SECRET,
        passReqToCallback: true, // 요청 객체를 콜백
      },
      async (req, jwtPayload, done) => {
        try {
          const user = await models.User.findOne({
            where: { id: jwtPayload.id },
            attributes: { exclude: ['deletedAt', 'updatedAt', 'deletedAt'] },
            raw: true,
          });

          if (!user) {
            return done(new ErrClass(ErrInfo.UnAuthorized));
          }

          const token = ExtractJWT.fromAuthHeaderAsBearerToken()(req);

          const accessToken = await models.AccessToken.findOne({
            where: { userId: jwtPayload.id },
            attributes: ['webToken', 'appToken'],
            raw: true,
          });

          if (
            !accessToken ||
            (accessToken.webToken !== token && accessToken.appToken !== token)
          ) {
            return done(new ErrClass(ErrInfo.UnAuthorized));
          }

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      },
    ),
  );
};

export const checkUserToken = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, async (_err, user) => {
    if (user) {
      req.user = user;
    }
    next();
  })(req, res, next);
};
