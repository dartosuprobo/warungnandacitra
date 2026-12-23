import React, { useState } from 'react';

const photos = {
  chicken: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Ayam_goreng_in_Jakarta.JPG/500px-Ayam_goreng_in_Jakarta.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Ayam_goreng_in_Jakarta.JPG',
    creator: 'Midori',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  pecel: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Pecel_Solo.JPG/500px-Pecel_Solo.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Pecel_Solo.JPG',
    creator: 'Gunawan Kartapranata',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  fish: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Lele_Goreng_203802.jpg/500px-Lele_Goreng_203802.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Lele_Goreng_203802.jpg',
    creator: 'Abdul Hanif Arromy',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  tea: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/ES_TEH_MANIS.jpg/500px-ES_TEH_MANIS.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:ES_TEH_MANIS.jpg',
    creator: 'Muhammad Reyhand',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  coconut: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Es_Kelapa_Muda.JPG/500px-Es_Kelapa_Muda.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:Es_Kelapa_Muda.JPG',
    creator: 'Gunawan Kartapranata',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  tempe: {
    src: 'https://live.staticflickr.com/65535/53783330808_f1c70a0efe_z.jpg',
    source: 'https://www.flickr.com/photos/34128007@N04/53783330808',
    creator: 'Thank You (24 Millions) Views',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
  egg: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Nasi_Telur_dan_Es_Teh_Manis.jpg/500px-Nasi_Telur_dan_Es_Teh_Manis.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Nasi_Telur_dan_Es_Teh_Manis.jpg',
    creator: 'Mallory Cessair',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  soup: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Indonesian_food_during_Eid.jpg/500px-Indonesian_food_during_Eid.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Indonesian_food_during_Eid.jpg',
    creator: 'AWG97',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  meal: {
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    source: 'https://unsplash.com/',
    creator: 'Unsplash',
  },
  citrus: {
    src: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80',
    source: 'https://unsplash.com/',
    creator: 'Unsplash',
  },
  soda: {
    src: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
    source: 'https://unsplash.com/',
    creator: 'Unsplash',
  },
};

const getPhoto = (name) => {
  const normalized = String(name).toLowerCase();

  if (normalized.includes('degan')) return photos.coconut;
  if (normalized.includes('soda') || normalized.includes('blewah')) return photos.soda;
  if (normalized.includes('jeruk')) return photos.citrus;
  if (normalized.includes('teh')) return photos.tea;
  if (normalized.includes('telur')) return photos.egg;
  if (normalized.includes('pecel')) return photos.pecel;
  if (normalized.includes('lele') || normalized.includes('belut')) return photos.fish;
  if (normalized.includes('tahu') || normalized.includes('tempe')) return photos.tempe;
  if (normalized.includes('gule') || normalized.includes('lodeh') || normalized.includes('asem')) return photos.soup;
  if (normalized.includes('ayam') || normalized.includes('ati') || normalized.includes('ampela')
    || normalized.includes('ceker') || normalized.includes('kepala') || normalized.includes('mentok')) {
    return photos.chicken;
  }

  return photos.meal;
};

const ProductImage = ({ name, imageUrl, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const photo = getPhoto(name);
  const imageSource = imageUrl || photo.src;

  if (failed) {
    return (
      <div role="img" aria-label={`Foto ${name} tidak tersedia`} className={`grid place-items-center bg-stone-100 px-3 text-center text-xs text-stone-500 ${className}`}>
        Foto {name} tidak dapat dimuat
      </div>
    );
  }

  return (
    <figure role="group" aria-label={`Foto ${name}`} className={`relative isolate overflow-hidden bg-stone-100 ${className}`}>
      <img
        src={imageSource}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {!imageUrl && (
        <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-stone-950/65 px-2 py-1.5 text-[9px] font-medium text-white backdrop-blur-[2px]">
          <a href={photo.source} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">
            Foto: {photo.creator}
          </a>
          {photo.license && (
            <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded bg-white/15 px-1.5 py-0.5 hover:bg-white/25">
              {photo.license}
            </a>
          )}
        </figcaption>
      )}
    </figure>
  );
};

export default ProductImage;
