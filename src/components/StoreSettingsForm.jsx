import React, { useEffect, useState } from 'react';
import { FiSave } from 'react-icons/fi';
import { useStoreSettings } from '../context/StoreSettingsContext';

const StoreSettingsForm = () => {
  const { settings, saveSettings } = useStoreSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback('');
    setError('');

    const storeName = form.store_name.trim();
    const whatsappNumber = form.whatsapp_number.replace(/[^\d+]/g, '');
    const serviceFee = Number(form.service_fee);
    if (!storeName) {
      setError('Nama warung wajib diisi.');
      return;
    }
    if (!/^\+?\d{9,15}$/.test(whatsappNumber)) {
      setError('Nomor WhatsApp harus berisi 9–15 digit.');
      return;
    }
    if (!Number.isInteger(serviceFee) || serviceFee < 0) {
      setError('Biaya layanan harus berupa angka Rupiah nol atau lebih.');
      return;
    }

    setSaving(true);
    try {
      await saveSettings({
        store_name: storeName,
        whatsapp_number: whatsappNumber,
        service_fee: serviceFee,
      });
      setFeedback('Pengaturan warung berhasil disimpan.');
    } catch (saveError) {
      setError(`Gagal menyimpan pengaturan: ${saveError.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Profil warung</p>
        <h2 className="mt-1 text-xl font-extrabold text-stone-900">Pengaturan</h2>
      </div>
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold text-stone-700">
          Nama warung
          <input
            name="store_name"
            value={form.store_name}
            onChange={handleChange}
            maxLength={80}
            required
            className="min-h-11 rounded-xl border border-stone-200 px-3 font-normal"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-stone-700">
          Nomor WhatsApp
          <input
            name="whatsapp_number"
            type="tel"
            value={form.whatsapp_number}
            onChange={handleChange}
            placeholder="081331121251"
            required
            className="min-h-11 rounded-xl border border-stone-200 px-3 font-normal"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-stone-700 sm:max-w-xs">
          Biaya layanan (Rupiah)
          <input
            name="service_fee"
            type="number"
            min="0"
            step="500"
            value={form.service_fee}
            onChange={handleChange}
            required
            className="min-h-11 rounded-xl border border-stone-200 px-3 font-normal"
          />
        </label>
        <div className="flex flex-col justify-end gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            <FiSave />
            {saving ? 'Menyimpan...' : 'Simpan pengaturan'}
          </button>
        </div>
        {(feedback || error) && (
          <p role={error ? 'alert' : 'status'} className={`text-sm sm:col-span-2 ${error ? 'text-red-700' : 'text-emerald-700'}`}>
            {error || feedback}
          </p>
        )}
      </form>
    </section>
  );
};

export default StoreSettingsForm;
