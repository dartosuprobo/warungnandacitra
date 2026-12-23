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
    <section aria-label="Promosi warung" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Kenalan dengan kami</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Cerita dari {settings.store_name}</h2>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={showPrevious} aria-label="Promosi sebelumnya" className="grid h-10 w-10 place-items-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-orange-50">
            <FiChevronLeft size={20} />
          </button>
          <button type="button" onClick={showNext} aria-label="Promosi berikutnya" className="grid h-10 w-10 place-items-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-orange-50">
            <FiChevronRight size={20} />
          </button>
        </div>
      </div>

      <article className="relative isolate aspect-video overflow-hidden rounded-3xl bg-stone-900 shadow-xl shadow-orange-950/10">
        <img key={activePromo.image} src={activePromo.image} alt="" className="promo-image-motion absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-stone-950/85 via-stone-950/40 to-transparent" />
        <div className="absolute inset-0 z-10 flex flex-col items-start justify-center p-6 text-white sm:p-10 lg:p-14">
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur sm:text-xs">
            {activePromo.label}
          </span>
          <h3 className="mt-4 max-w-xl text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{activePromo.title}</h3>
          <p className="mt-3 max-w-md text-xs leading-5 text-white/85 sm:text-base sm:leading-7">{activePromo.description}</p>
          <span className="mt-5 inline-flex items-center rounded-full bg-primary px-4 py-2 text-xs font-bold sm:text-sm">
            Tayangan promosi
          </span>
          <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1 text-[9px] text-white/80 sm:bottom-4 sm:right-6 sm:text-[10px]">
            Foto: <a href={activePromo.source} target="_blank" rel="noopener noreferrer" className="underline">{activePromo.creator}</a>
            <span>·</span>
            <a href={activePromo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{activePromo.license}</a>
          </div>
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
