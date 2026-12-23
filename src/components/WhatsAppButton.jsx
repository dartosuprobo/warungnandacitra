import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { useStoreSettings } from '../context/StoreSettingsContext';

const WhatsAppButton = () => {
  const { settings } = useStoreSettings();
  const whatsappNumber = String(settings.whatsapp_number).replace(/\D/g, '').replace(/^0/, '62');
  const message = encodeURIComponent(`Halo ${settings.store_name}, saya perlu bantuan.`);

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Bantuan melalui WhatsApp ${settings.whatsapp_number}`}
      className="fixed bottom-24 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-[#1fb95a] md:bottom-6 md:right-6"
    >
      <FaWhatsapp size={22} />
      <span>Bantuan</span>
    </a>
  );
};

export default WhatsAppButton;
