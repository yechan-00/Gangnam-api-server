import config from 'config';
import Sequelize from 'sequelize';

import User from './common/models/User.js';

const dbconfig = config.sequelize;

const db = {};

const sequelize = new Sequelize(
  dbconfig.database,
  dbconfig.username,
  dbconfig.password,
  dbconfig,
);

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// common 모델들
db.User = User(sequelize, Sequelize);

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

export default db;
