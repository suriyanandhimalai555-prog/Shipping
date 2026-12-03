import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const ShippingCalculationLog = sequelize.define(
  'ShippingCalculationLog',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    pickupPincode: {
      type: DataTypes.STRING(6),
      allowNull: false,
    },
    pickupCity: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pickupState: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dropPincode: {
      type: DataTypes.STRING(6),
      allowNull: false,
    },
    dropCity: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dropState: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    weightGrams: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    zoneCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    baseCharge: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    additionalCharge: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    odaCharge: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    gstAmount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    totalAmount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
  },
  {
    tableName: 'shipping_calculation_logs',
    timestamps: true,
  }
);

export default ShippingCalculationLog;