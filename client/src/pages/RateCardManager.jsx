import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil, Check, X, Loader2, Plus } from 'lucide-react';

const API_BASE = `${import.meta.env.VITE_APP_BASE_URL}/api/shipping`;

const RateCardManager = () => {
  const [rates, setRates] = useState([]);
  const [loadingRates, setLoadingRates] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    basePrice: '',
    additionalPrice: '',
    odaSurcharge: '',
    estimatedDays: '',
  });
  const [savingId, setSavingId] = useState(null);

  const [odaPincode, setOdaPincode] = useState('');
  const [odaReason, setOdaReason] = useState('');
  const [addingOda, setAddingOda] = useState(false);

  const [banner, setBanner] = useState({ type: '', message: '' });

  const showBanner = (type, message) => {
    setBanner({ type, message });
    setTimeout(() => setBanner({ type: '', message: '' }), 3500);
  };

  const fetchRates = async () => {
    setLoadingRates(true);
    try {
      const { data } = await axios.get(`${API_BASE}/rates`);
      setRates(data.data || []);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load zone rates.');
    } finally {
      setLoadingRates(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleEditClick = (rate) => {
    setEditingId(rate.id);
    setEditForm({
      basePrice: String(rate.basePrice),
      additionalPrice: String(rate.additionalPrice),
      odaSurcharge: String(rate.odaSurcharge),
      estimatedDays: rate.estimatedDays || '',
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({
      basePrice: '',
      additionalPrice: '',
      odaSurcharge: '',
      estimatedDays: '',
    });
  };

  const handleFieldChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveRate = async (id) => {
    const basePrice = Number(editForm.basePrice);
    const additionalPrice = Number(editForm.additionalPrice);
    const odaSurcharge = Number(editForm.odaSurcharge);
    const estimatedDays = editForm.estimatedDays.trim();

    if (
      Number.isNaN(basePrice) ||
      basePrice < 0 ||
      Number.isNaN(additionalPrice) ||
      additionalPrice < 0 ||
      Number.isNaN(odaSurcharge) ||
      odaSurcharge < 0 ||
      !estimatedDays
    ) {
      showBanner('error', 'Please enter valid non-negative amounts and transit days.');
      return;
    }

    setSavingId(id);
    try {
      const payload = {
        basePrice,
        additionalPrice,
        odaSurcharge,
        estimatedDays,
      };
      const { data } = await axios.put(`${API_BASE}/rates/${id}`, payload);
      const updated = data.data || payload;

      setRates((prev) =>
        prev.map((rate) => (rate.id === id ? { ...rate, ...updated } : rate))
      );
      setEditingId(null);
      showBanner('success', 'Rate updated successfully.');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to update rate.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddOda = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(odaPincode)) {
      showBanner('error', 'Enter a valid 6-digit Indian pincode.');
      return;
    }

    setAddingOda(true);
    try {
      await axios.post(`${API_BASE}/oda`, {
        pincode: odaPincode,
        reason: odaReason.trim() || 'Custom ODA Pincode',
      });
      setOdaPincode('');
      setOdaReason('');
      showBanner('success', `Pincode ${odaPincode} marked as ODA.`);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to add ODA pincode.');
    } finally {
      setAddingOda(false);
    }
  };

  return (
    <div className="space-y-6">
      {banner.message && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-medium border ${
            banner.type === 'error'
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {banner.message}
        </div>
      )}

      {/* Editable Zone Rate Table */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">Configured Zone Rate Slabs</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit base slab prices, extra weight slab charges, ODA surcharges, or transit estimates.
          </p>
        </div>

        {loadingRates ? (
          <div className="py-10 flex items-center justify-center text-slate-500 gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading rates...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-3 px-4">Zone</th>
                  <th className="py-3 px-4">Base (First 500g)</th>
                  <th className="py-3 px-4">Extra (Per 500g)</th>
                  <th className="py-3 px-4">ODA Surcharge</th>
                  <th className="py-3 px-4">Est. Transit</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rates.map((rate) => {
                  const isEditing = editingId === rate.id;
                  const isSaving = savingId === rate.id;

                  return (
                    <tr
                      key={rate.id}
                      className={isEditing ? 'bg-indigo-50/40' : 'hover:bg-slate-50/60'}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div>{rate.zoneName}</div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {rate.zoneCode}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={editForm.basePrice}
                            onChange={(e) => handleFieldChange('basePrice', e.target.value)}
                            className="w-24 px-2.5 py-1.5 border border-indigo-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <span>₹{Number(rate.basePrice).toFixed(2)}</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={editForm.additionalPrice}
                            onChange={(e) => handleFieldChange('additionalPrice', e.target.value)}
                            className="w-24 px-2.5 py-1.5 border border-indigo-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <span>₹{Number(rate.additionalPrice).toFixed(2)}</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={editForm.odaSurcharge}
                            onChange={(e) => handleFieldChange('odaSurcharge', e.target.value)}
                            className="w-24 px-2.5 py-1.5 border border-indigo-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <span>₹{Number(rate.odaSurcharge).toFixed(2)}</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editForm.estimatedDays}
                            onChange={(e) => handleFieldChange('estimatedDays', e.target.value)}
                            placeholder="e.g. 2-4 Days"
                            className="w-28 px-2.5 py-1.5 border border-indigo-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <span>{rate.estimatedDays}</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleSaveRate(rate.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition disabled:opacity-60"
                            >
                              {isSaving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              Save
                            </button>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={handleCancelEdit}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg transition"
                            >
                              <X className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleEditClick(rate)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Custom ODA Pincode */}
      <form
        onSubmit={handleAddOda}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900">Add Custom ODA Pincode</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <input
            type="text"
            maxLength={6}
            value={odaPincode}
            onChange={(e) => setOdaPincode(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit Pincode"
            className="px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="text"
            value={odaReason}
            onChange={(e) => setOdaReason(e.target.value)}
            placeholder="Reason (e.g. Hilly Area)"
            className="px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={addingOda}
            className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl py-2.5 transition disabled:opacity-60"
          >
            {addingOda ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Mark as ODA
          </button>
        </div>
      </form>
    </div>
  );
};

export default RateCardManager;