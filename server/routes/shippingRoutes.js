import express from 'express';
import {
  calculateShipping,
  checkPincode,
  getAllRates,
  updateRate,
  getOdaPincodes,
  addOdaPincode,
  deleteOdaPincode,
} from '../controllers/shippingController.js';

const router = express.Router();

router.post('/calculate', calculateShipping);
router.get('/pincode/:pincode', checkPincode);

router.get('/rates', getAllRates);
router.put('/rates/:id', updateRate);

router.get('/oda', getOdaPincodes);
router.post('/oda', addOdaPincode);
router.delete('/oda/:id', deleteOdaPincode);

export default router;