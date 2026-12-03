import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const ShippingRate = sequelize.define(
  'ShippingRate',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    zoneCode: {
      type: DataTypes.ENUM('LOCAL', 'WITHIN_STATE', 'NATIONAL', 'ODA'),
      allowNull: false,
    },
    zoneName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    baseWeightGrams: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 500,
    },
    basePrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    additionalWeightGrams: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 500,
    },
    additionalPrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    odaSurcharge: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    estimatedDays: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: 'shipping_rates',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['zoneCode'],
      },
    ],
  }
);

export const seedDefaultRates = async () => {
  const count = await ShippingRate.count();
  if (count === 0) {
    await ShippingRate.bulkCreate([
      {
        zoneCode: 'LOCAL',
        zoneName: 'Same City / District',
        baseWeightGrams: 500,
        basePrice: 40,
        additionalWeightGrams: 500,
        additionalPrice: 15,
        odaSurcharge: 0,
        estimatedDays: '1-2 Days',
      },
      {
        zoneCode: 'WITHIN_STATE',
        zoneName: 'Same State',
        baseWeightGrams: 500,
        basePrice: 60,
        additionalWeightGrams: 500,
        additionalPrice: 25,
        odaSurcharge: 0,
        estimatedDays: '2-4 Days',
      },
      {
        zoneCode: 'NATIONAL',
        zoneName: 'State to Another State',
        baseWeightGrams: 500,
        basePrice: 90,
        additionalWeightGrams: 500,
        additionalPrice: 40,
        odaSurcharge: 0,
        estimatedDays: '4-6 Days',
      },
      {
        zoneCode: 'ODA',
        zoneName: 'Out of Delivery Area (ODA / Remote)',
        baseWeightGrams: 500,
        basePrice: 120,
        additionalWeightGrams: 500,
        additionalPrice: 55,
        odaSurcharge: 100,
        estimatedDays: '6-9 Days',
      },
    ]);
    console.log('Default Indian Post-style shipping rates seeded.');
  }
};

export default ShippingRate;