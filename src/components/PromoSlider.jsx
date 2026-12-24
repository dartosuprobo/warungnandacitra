import React, { useEffect, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useStoreSettings } from '../context/StoreSettingsContext';

const promos = [
  {
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Ayam_goreng_in_Jakarta.JPG/500px-Ayam_goreng_in_Jakarta.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Ayam_goreng_in_Jakarta.JPG',
    creator: 'Midori',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    title: 'Rasa rumahan, bikin rindu',
    description: 'Menu hangat dan lezat untuk menemani harimu.',
    label: 'Dimasak segar setiap hari',
  },
  {
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Pecel_Solo.JPG/500px-Pecel_Solo.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Pecel_Solo.JPG',
    creator: 'Gunawan Kartapranata',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    title: 'Temukan menu favoritmu',
    description: 'Pilihan lauk dan minuman untuk seluruh keluarga.',
    label: 'Pilihan pelanggan',
  },
  {
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Es_Kelapa_Muda.JPG/500px-Es_Kelapa_Muda.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Es_Kelapa_Muda.JPG',
    creator: 'Gunawan Kartapranata',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    title: 'Lapar? Pesan sekarang',
    description: 'Pesan praktis dan hubungi kami jika perlu bantuan.',
    label: 'Pemesanan mudah',
  },
];

const PromoSlider = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { settings } = useStoreSettings();
  const activePromo = promos[activeIndex];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % promos.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  const showPrevious = () => setActiveIndex((current) => (current - 1 + promos.length) % promos.length);
  const showNext = () => setActiveIndex((current) => (current + 1) % promos.length);

  return (
    <section aria-label="Promosi warung" className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-5 lg:px-8">
      <article className="relative isolate min-h-[270px] overflow-hidden rounded-[1.75rem] bg-[#f4d0a6] shadow-sm sm:min-h-[310px] lg:min-h-[350px]">
        <div className="absolute inset-y-0 right-0 w-[58%] sm:w-1/2">
          <img key={activePromo.image} src={activePromo.image} alt="" className="promo-image-motion h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f4d0a6] via-[#f4d0a6]/65 to-transparent" />
        </div>
        <div className="relative z-10 flex min-h-[270px] w-[72%] flex-col items-start justify-center px-5 py-6 sm:min-h-[310px] sm:w-7/12 sm:px-9 lg:min-h-[350px] lg:px-12">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#45634b] sm:text-xs">{settings.store_name}</p>
          <span className="mt-3 rounded-full bg-white/70 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#45634b] sm:text-[10px]">
            {activePromo.label}
          </span>
          <h2 className="mt-3 max-w-md text-2xl font-extrabold leading-[1.08] tracking-tight text-[#233c2c] sm:text-4xl lg:text-5xl">{activePromo.title}</h2>
          <p className="mt-2 max-w-sm text-xs leading-5 text-stone-700 sm:mt-3 sm:text-sm sm:leading-6">{activePromo.description}</p>
          <a href="#menu" className="mt-4 inline-flex min-h-10 items-center rounded-full bg-primary px-4 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600 sm:mt-5 sm:min-h-11 sm:px-5 sm:text-sm">
            Jelajahi menu <span aria-hidden="true" className="ml-2">→</span>
          </a>
        </div>
        <div className="absolute right-3 top-3 z-20 flex gap-1.5 sm:right-5 sm:top-5 sm:gap-2">
          <button type="button" onClick={showPrevious} aria-label="Promosi sebelumnya" className="grid h-8 w-8 place-items-center rounded-full bg-white/85 text-stone-700 shadow-sm transition hover:bg-white sm:h-10 sm:w-10">
            <FiChevronLeft size={18} />
          </button>
          <button type="button" onClick={showNext} aria-label="Promosi berikutnya" className="grid h-8 w-8 place-items-center rounded-full bg-white/85 text-stone-700 shadow-sm transition hover:bg-white sm:h-10 sm:w-10">
            <FiChevronRight size={18} />
          </button>
        </div>
        <div className="absolute bottom-2 right-2 z-20 rounded-full bg-stone-950/55 px-2 py-1 text-[8px] text-white/90 sm:bottom-3 sm:right-4 sm:text-[9px]">
          Foto: <a href={activePromo.source} target="_blank" rel="noopener noreferrer" className="underline">{activePromo.creator}</a>
          <span> · </span>
          <a href={activePromo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{activePromo.license}</a>
        </div>
      </article>

      <div className="mt-3 flex justify-center gap-2" aria-label="Pilih promosi">
        {promos.map((promo, index) => (
          <button
            key={promo.image}
            type="button"
            aria-current={activeIndex === index ? 'true' : undefined}
            aria-label={`Tampilkan promosi ${index + 1}: ${promo.title}`}
            onClick={() => setActiveIndex(index)}
            className={`h-2.5 rounded-full transition-all ${activeIndex === index ? 'w-8 bg-primary' : 'w-2.5 bg-stone-300 hover:bg-stone-400'}`}
          />
        ))}
      </div>
    </section>
  );
};

export default PromoSlider;
