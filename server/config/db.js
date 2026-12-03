import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const useSsl =
  process.env.DB_SSL === 'true' ||
  (isProduction && Boolean(process.env.DATABASE_URL));

const sequelizeOptions = {
  dialect: 'postgres',
  logging: false,
  ...(useSsl && {
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  }),
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, sequelizeOptions)
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        ...sequelizeOptions,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
      }
    );

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(
      `PostgreSQL connected (${process.env.DATABASE_URL ? 'DATABASE_URL' : 'local DB config'}).`
    );
  } catch (error) {
    console.error('Unable to connect to PostgreSQL:', error.message);
    process.exit(1);
  }
};

export default sequelize;