import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const OdaPincode = sequelize.define(
  'OdaPincode',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    pincode: {
      type: DataTypes.STRING(6),
      allowNull: false,
      unique: true,
    },
    district: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reason: {
      type: DataTypes.STRING,
      defaultValue: 'Remote / ODA Location',
    },
  },
  {
    tableName: 'oda_pincodes',
    timestamps: true,
  }
);

export default OdaPincode;