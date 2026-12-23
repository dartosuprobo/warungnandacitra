import React, { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [-2.5, 118];

const MapEvents = ({ onSelect, coordinates }) => {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  if (!coordinates) return null;

  return (
    <CircleMarker
      center={coordinates}
      radius={9}
      pathOptions={{ color: '#f97316', fillColor: '#f97316', fillOpacity: 0.8 }}
    />
  );
};

const MapView = ({ center, zoom }) => {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, map, zoom]);

  return null;
};

const LocationPicker = ({ latitude, longitude, onSelect }) => {
  const hasCoordinates = latitude != null
    && longitude != null
    && Number.isFinite(Number(latitude))
    && Number.isFinite(Number(longitude));
  const coordinates = hasCoordinates ? [Number(latitude), Number(longitude)] : null;
  const [mapView, setMapView] = useState({
    center: coordinates || DEFAULT_CENTER,
    zoom: coordinates ? 16 : 5,
  });
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    if (coordinates) {
      setMapView({ center: coordinates, zoom: 16 });
    }
  }, [latitude, longitude]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Browser ini tidak mendukung akses lokasi.');
      return;
    }

    setGettingLocation(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords: position }) => {
        onSelect(position.latitude, position.longitude);
        setMapView({ center: [position.latitude, position.longitude], zoom: 16 });
        setGettingLocation(false);
      },
      (error) => {
        const messages = {
          1: 'Izin lokasi ditolak. Pilih titik dengan mengeklik peta.',
          2: 'Lokasi tidak tersedia. Pilih titik dengan mengeklik peta.',
          3: 'Permintaan lokasi terlalu lama. Coba lagi atau pilih titik di peta.',
        };
        setLocationError(messages[error.code] || 'Gagal mendapatkan lokasi.');
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">Klik peta untuk memilih titik rumah.</p>
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={gettingLocation}
          className="rounded-md border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {gettingLocation ? 'Mencari lokasi...' : 'Gunakan lokasi saat ini'}
        </button>
      </div>
      {locationError && <p className="mb-2 text-sm text-red-600" role="alert">{locationError}</p>}
      <MapContainer
        center={mapView.center}
        zoom={mapView.zoom}
        scrollWheelZoom
        style={{ height: '360px', width: '100%' }}
      >
        <MapView center={mapView.center} zoom={mapView.zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEvents onSelect={onSelect} coordinates={coordinates} />
      </MapContainer>
      <p className="mt-2 text-sm text-gray-600">
        {coordinates
          ? `Titik terpilih: ${coordinates[0].toFixed(6)}, ${coordinates[1].toFixed(6)}`
          : 'Titik belum dipilih; alamat teks tetap dapat digunakan.'}
      </p>
    </div>
  );
};

export default LocationPicker;
