import { useEffect } from 'react';
import { Crosshair, MapPin } from 'lucide-react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useGeolocation } from '../../hooks/useGeolocation';
import { formatCoordinates } from '../../utils/formatters';
import { createPickerPinIcon } from './MapMarkers';

const PRESET_LOCATIONS = [
  { label: 'Indiranagar 100ft Rd', lat: 12.9784, lng: 77.6408 },
  { label: 'MG Road Central', lat: 12.9756, lng: 77.6066 },
  { label: 'Koramangala 4th Block', lat: 12.9352, lng: 77.6245 },
  { label: 'Jayanagar 3rd Block', lat: 12.9279, lng: 77.5833 },
];

function ClickAndPanHandler({
  latitude,
  longitude,
  onSelect,
}: {
  latitude: number;
  longitude: number;
  onSelect: (lat: number, lng: number) => void;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom(), { animate: true });
  }, [latitude, longitude, map]);

  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });

  return null;
}

interface LocationPickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number, suggestedLabel?: string) => void;
}

export function LocationPicker({ latitude, longitude, onChange }: LocationPickerProps) {
  const { loading, error, locate } = useGeolocation();

  const handleUseGps = async () => {
    const coords = await locate();
    if (coords) {
      onChange(coords.latitude, coords.longitude, 'Current GPS Location');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <MapPin className="h-4 w-4 text-teal-600" />
          <span>Click anywhere on the map or drag pin</span>
          <span className="rounded-md bg-navy-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-navy-800 tabular-nums">
            {formatCoordinates(latitude, longitude, 5)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleUseGps()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          <Crosshair className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Locating GPS...' : 'Use My GPS'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESET_LOCATIONS.map((loc) => (
          <button
            key={loc.label}
            type="button"
            onClick={() => onChange(loc.lat, loc.lng, loc.label)}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-teal-500 hover:text-teal-700"
          >
            {loc.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {error}
        </p>
      )}

      <div className="h-64 w-full overflow-hidden rounded-xl border border-slate-200">
        <MapContainer center={[latitude, longitude]} zoom={14} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickAndPanHandler
            latitude={latitude}
            longitude={longitude}
            onSelect={(lat, lng) => onChange(lat, lng)}
          />
          <Marker
            position={[latitude, longitude]}
            icon={createPickerPinIcon()}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
              },
            }}
          />
        </MapContainer>
      </div>
    </div>
  );
}
