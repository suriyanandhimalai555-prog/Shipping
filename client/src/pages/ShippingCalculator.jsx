import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Package, IndianRupee, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const API_BASE = `${import.meta.env.VITE_APP_BASE_URL}/api/shipping`;

const ShippingCalculator = () => {
  const [pickupPincode, setPickupPincode] = useState('');
  const [dropPincode, setDropPincode] = useState('');
  const [weight, setWeight] = useState('500');
  const [weightUnit, setWeightUnit] = useState('g');

  const [pickupMeta, setPickupMeta] = useState(null);
  const [dropMeta, setDropMeta] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-resolve Pickup Pincode
  useEffect(() => {
    if (pickupPincode.length === 6) {
      axios
        .get(`${API_BASE}/pincode/${pickupPincode}`)
        .then((res) => setPickupMeta(res.data.data))
        .catch(() => setPickupMeta({ error: 'Invalid pincode' }));
    } else {
      setPickupMeta(null);
    }
  }, [pickupPincode]);

  // Auto-resolve Drop Pincode
  useEffect(() => {
    if (dropPincode.length === 6) {
      axios
        .get(`${API_BASE}/pincode/${dropPincode}`)
        .then((res) => setDropMeta(res.data.data))
        .catch(() => setDropMeta({ error: 'Invalid pincode' }));
    } else {
      setDropMeta(null);
    }
  }, [dropPincode]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const { data } = await axios.post(`${API_BASE}/calculate`, {
        pickupPincode,
        dropPincode,
        weight: Number(weight),
        weightUnit,
      });
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  const zoneBadgeColor = {
    LOCAL: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    WITHIN_STATE: 'bg-blue-100 text-blue-800 border-blue-200',
    NATIONAL: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    ODA: 'bg-amber-100 text-amber-800 border-amber-200',
  };

  return (
    <div className="grid md:grid-cols-12 gap-6">
      {/* Input Form */}
      <form
        onSubmit={handleCalculate}
        className="md:col-span-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5"
      >
        <h2 className="text-lg font-bold text-slate-900">Calculate Shipping Cost</h2>

        {/* Pickup Pincode */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Pickup Pincode
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              maxLength={6}
              value={pickupPincode}
              onChange={(e) => setPickupPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 600001"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>
          {pickupMeta && (
            <p className={`text-xs mt-1.5 ${pickupMeta.error ? 'text-red-500' : 'text-emerald-600 font-medium'}`}>
              {pickupMeta.error
                ? pickupMeta.error
                : `${pickupMeta.postOfficeName}, ${pickupMeta.district}, ${pickupMeta.state}`}
            </p>
          )}
        </div>

        {/* Drop Pincode */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Delivery (Drop) Pincode
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              maxLength={6}
              value={dropPincode}
              onChange={(e) => setDropPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 620001"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>
          {dropMeta && (
            <p className={`text-xs mt-1.5 ${dropMeta.error ? 'text-red-500' : 'text-emerald-600 font-medium'}`}>
              {dropMeta.error
                ? dropMeta.error
                : `${dropMeta.postOfficeName}, ${dropMeta.district}, ${dropMeta.state}`}
            </p>
          )}
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Package Weight
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Package className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="number"
                step="any"
                min="1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Enter weight"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>
            <select
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value)}
              className="px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 font-medium outline-none"
            >
              <option value="g">Grams (g)</option>
              <option value="kg">Kilograms (kg)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Calculate Shipping Rate'}
        </button>
      </form>

      {/* Result Card */}
      <div className="md:col-span-6">
        {result ? (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  zoneBadgeColor[result.zone.code]
                }`}
              >
                {result.zone.name}
              </span>
              <span className="text-xs font-medium text-slate-500">
                Est. Delivery: <strong className="text-slate-800">{result.zone.estimatedDays}</strong>
              </span>
            </div>

            {/* Route Summary */}
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <p className="text-xs text-slate-500">FROM</p>
                <p className="font-bold text-slate-900">{result.pickup.district}</p>
                <p className="text-xs text-slate-600">
                  {result.pickup.state} ({result.pickup.pincode})
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-indigo-500" />
              <div className="text-right">
                <p className="text-xs text-slate-500">TO</p>
                <p className="font-bold text-slate-900">{result.drop.district}</p>
                <p className="text-xs text-slate-600">
                  {result.drop.state} ({result.drop.pincode})
                </p>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
              <div className="flex justify-between text-slate-600">
                <span>Base Charge (first {result.weight.baseSlabGrams}g)</span>
                <span>₹{result.charges.baseCharge.toFixed(2)}</span>
              </div>

              {result.charges.additionalCharge > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    Additional Weight ({result.weight.additionalSlabs} extra slab{result.weight.additionalSlabs > 1 ? 's' : ''})
                  </span>
                  <span>₹{result.charges.additionalCharge.toFixed(2)}</span>
                </div>
              )}

              {result.charges.odaCharge > 0 && (
                <div className="flex justify-between text-amber-700 font-medium">
                  <span>ODA Remote Surcharge</span>
                  <span>₹{result.charges.odaCharge.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>GST ({result.charges.gstPercent}%)</span>
                <span>₹{result.charges.gstAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-lg font-bold text-slate-900">
                <span>Total Shipping Amount</span>
                <span className="flex items-center text-indigo-600 text-2xl">
                  <IndianRupee className="w-5 h-5" />
                  {result.charges.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[300px] bg-white rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
            <Package className="w-12 h-12 mb-3 stroke-1" />
            <p className="font-medium text-slate-600">No Calculation Yet</p>
            <p className="text-xs mt-1">
              Enter pickup pincode, drop pincode, and weight to view zone classification and shipping charges.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShippingCalculator;