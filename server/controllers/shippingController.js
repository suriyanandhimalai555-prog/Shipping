import axios from 'axios';
import ShippingRate from '../models/ShippingRate.js';
import OdaPincode from '../models/OdaPincode.js';
import ShippingCalculationLog from '../models/ShippingCalculationLog.js';

// States/UTs classified as Special/ODA zones in standard Indian shipping matrices
const REMOTE_ODA_STATES = [
  'jammu & kashmir',
  'jammu and kashmir',
  'ladakh',
  'andaman & nicobar islands',
  'andaman and nicobar islands',
  'lakshadweep',
  'arunachal pradesh',
  'assam',
  'manipur',
  'meghalaya',
  'mizoram',
  'nagaland',
  'sikkim',
  'tripura',
];

const fetchPincodeDetails = async (pincode) => {
  const { data } = await axios.get(
    `https://api.postalpincode.in/pincode/${pincode}`,
    { timeout: 8000 }
  );

  if (!Array.isArray(data) || data[0]?.Status !== 'Success' || !data[0]?.PostOffice?.length) {
    throw new Error(`Invalid or unserviceable pincode: ${pincode}`);
  }

  const postOffices = data[0].PostOffice;
  // Prefer a Delivery post office if available
  const primaryOffice =
    postOffices.find((po) => po.DeliveryStatus === 'Delivery') || postOffices[0];

  const hasDeliveryOffice = postOffices.some(
    (po) => po.DeliveryStatus === 'Delivery'
  );

  return {
    pincode,
    postOfficeName: primaryOffice.Name,
    district: primaryOffice.District,
    division: primaryOffice.Division,
    region: primaryOffice.Region,
    state: primaryOffice.State,
    hasDeliveryOffice,
    postOfficesCount: postOffices.length,
  };
};

// POST /api/shipping/calculate
export const calculateShipping = async (req, res) => {
  try {
    const { pickupPincode, dropPincode, weight, weightUnit = 'g' } = req.body;

    // 1. Validate inputs
    const pinRegex = /^[1-9][0-9]{5}$/;
    if (!pinRegex.test(String(pickupPincode)) || !pinRegex.test(String(dropPincode))) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid 6-digit Indian pincodes for pickup and drop.',
      });
    }

    const numericWeight = Number(weight);
    if (!numericWeight || numericWeight <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Weight must be greater than 0.',
      });
    }

    // Convert weight to grams if sent in kg
    const weightGrams =
      weightUnit.toLowerCase() === 'kg' ? numericWeight * 1000 : numericWeight;

    // 2. Fetch details from India Post Pincode API concurrently
    const [pickupInfo, dropInfo] = await Promise.all([
      fetchPincodeDetails(String(pickupPincode)),
      fetchPincodeDetails(String(dropPincode)),
    ]);

    // 3. Determine Zone (ODA -> LOCAL -> WITHIN_STATE -> NATIONAL)
    const customOda = await OdaPincode.findOne({
      where: { pincode: String(dropPincode) },
    });

    const isRemoteState = REMOTE_ODA_STATES.includes(
      dropInfo.state.trim().toLowerCase()
    );
    const isNonDeliveryPin = !dropInfo.hasDeliveryOffice;

    let zoneCode = 'NATIONAL';

    if (customOda || isRemoteState || isNonDeliveryPin) {
      zoneCode = 'ODA';
    } else if (
      pickupInfo.state.trim().toLowerCase() === dropInfo.state.trim().toLowerCase() &&
      pickupInfo.district.trim().toLowerCase() === dropInfo.district.trim().toLowerCase()
    ) {
      zoneCode = 'LOCAL';
    } else if (
      pickupInfo.state.trim().toLowerCase() === dropInfo.state.trim().toLowerCase()
    ) {
      zoneCode = 'WITHIN_STATE';
    } else {
      zoneCode = 'NATIONAL';
    }

    // 4. Fetch rate slab from PostgreSQL
    const rateSlab = await ShippingRate.findOne({ where: { zoneCode } });
    if (!rateSlab) {
      return res.status(404).json({
        success: false,
        message: `Rate configuration not found for zone: ${zoneCode}`,
      });
    }

    // 5. Calculate slab weight charges
    const baseCharge = rateSlab.basePrice;
    let additionalSlabs = 0;
    let additionalCharge = 0;

    if (weightGrams > rateSlab.baseWeightGrams) {
      const extraWeight = weightGrams - rateSlab.baseWeightGrams;
      additionalSlabs = Math.ceil(extraWeight / rateSlab.additionalWeightGrams);
      additionalCharge = additionalSlabs * rateSlab.additionalPrice;
    }

    const odaCharge = zoneCode === 'ODA' ? rateSlab.odaSurcharge : 0;
    const subtotal = baseCharge + additionalCharge + odaCharge;
    const gstAmount = Number((subtotal * 0.18).toFixed(2));
    const totalAmount = Number((subtotal + gstAmount).toFixed(2));

    // 6. Save calculation log in DB
    const log = await ShippingCalculationLog.create({
      pickupPincode: String(pickupPincode),
      pickupCity: pickupInfo.district,
      pickupState: pickupInfo.state,
      dropPincode: String(dropPincode),
      dropCity: dropInfo.district,
      dropState: dropInfo.state,
      weightGrams,
      zoneCode,
      baseCharge,
      additionalCharge,
      odaCharge,
      gstAmount,
      totalAmount,
    });

    return res.status(200).json({
      success: true,
      data: {
        calculationId: log.id,
        pickup: pickupInfo,
        drop: dropInfo,
        zone: {
          code: rateSlab.zoneCode,
          name: rateSlab.zoneName,
          estimatedDays: rateSlab.estimatedDays,
        },
        weight: {
          actualGrams: weightGrams,
          chargeableGrams:
            rateSlab.baseWeightGrams +
            additionalSlabs * rateSlab.additionalWeightGrams,
          baseSlabGrams: rateSlab.baseWeightGrams,
          additionalSlabs,
        },
        charges: {
          baseCharge,
          additionalCharge,
          odaCharge,
          subtotal,
          gstPercent: 18,
          gstAmount,
          totalAmount,
        },
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Failed to calculate shipping rate.',
    });
  }
};

// GET /api/shipping/pincode/:pincode (Instant pincode lookup for frontend preview)
export const checkPincode = async (req, res) => {
  try {
    const { pincode } = req.params;
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid 6-digit pincode.',
      });
    }
    const details = await fetchPincodeDetails(pincode);
    return res.status(200).json({ success: true, data: details });
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

// GET /api/shipping/rates (Fetch all zone rate slabs)
export const getAllRates = async (req, res) => {
  try {
    const rates = await ShippingRate.findAll({ order: [['basePrice', 'ASC']] });
    return res.status(200).json({ success: true, data: rates });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/shipping/rates/:id (Update slab pricing & transit days)
export const updateRate = async (req, res) => {
  try {
    const rate = await ShippingRate.findByPk(req.params.id);
    if (!rate) {
      return res.status(404).json({ success: false, message: 'Rate not found.' });
    }

    const { basePrice, additionalPrice, odaSurcharge, estimatedDays } = req.body;
    await rate.update({
      ...(basePrice !== undefined && { basePrice: Number(basePrice) }),
      ...(additionalPrice !== undefined && { additionalPrice: Number(additionalPrice) }),
      ...(odaSurcharge !== undefined && { odaSurcharge: Number(odaSurcharge) }),
      ...(estimatedDays !== undefined && { estimatedDays: String(estimatedDays).trim() }),
    });

    return res.status(200).json({ success: true, data: rate });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/shipping/oda (List custom ODA pincodes)
export const getOdaPincodes = async (req, res) => {
  try {
    const list = await OdaPincode.findAll({ order: [['createdAt', 'DESC']] });
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/shipping/oda (Add custom ODA pincode)
export const addOdaPincode = async (req, res) => {
  try {
    const { pincode, reason } = req.body;
    const details = await fetchPincodeDetails(String(pincode));

    const [oda, created] = await OdaPincode.findOrCreate({
      where: { pincode: String(pincode) },
      defaults: {
        district: details.district,
        state: details.state,
        reason: reason || 'Custom ODA Pincode',
      },
    });

    if (!created) {
      return res.status(409).json({
        success: false,
        message: 'Pincode is already listed as ODA.',
      });
    }

    return res.status(201).json({ success: true, data: oda });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE /api/shipping/oda/:id (Remove custom ODA pincode)
export const deleteOdaPincode = async (req, res) => {
  try {
    const deleted = await OdaPincode.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'ODA pincode not found.' });
    }
    return res.status(200).json({ success: true, message: 'Removed successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};