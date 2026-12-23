import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const defaultSettings = {
  store_name: 'Warung Nanda Citra',
  whatsapp_number: '081331121251',
  service_fee: 0,
};

const StoreSettingsContext = createContext(null);

export const StoreSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from('store_settings')
        .select('store_name, whatsapp_number, service_fee')
        .eq('id', 1)
        .maybeSingle();

      if (queryError) throw queryError;
      if (!data) throw new Error('Pengaturan warung belum tersedia. Jalankan migrasi database terbaru.');

      setSettings({
        ...data,
        service_fee: Number(data.service_fee),
      });
    } catch (loadError) {
      console.error('Gagal memuat pengaturan warung:', loadError);
      setError(loadError.message || 'Gagal memuat pengaturan warung.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const saveSettings = async (updates) => {
    const { data, error: updateError } = await supabase
      .from('store_settings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select('store_name, whatsapp_number, service_fee')
      .single();

    if (updateError) {
      setError(updateError.message);
      throw updateError;
    }

    const updatedSettings = {
      ...data,
      service_fee: Number(data.service_fee),
    };
    setSettings(updatedSettings);
    setError('');
    return updatedSettings;
  };

  return (
    <StoreSettingsContext.Provider value={{ settings, loading, error, refreshSettings, saveSettings }}>
      {children}
    </StoreSettingsContext.Provider>
  );
};

export const useStoreSettings = () => {
  const context = useContext(StoreSettingsContext);
  if (!context) throw new Error('useStoreSettings harus digunakan di dalam StoreSettingsProvider.');
  return context;
};
