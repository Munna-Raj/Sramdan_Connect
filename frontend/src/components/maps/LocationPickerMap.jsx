import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DEFAULT_CENTER = [27.7172, 85.324];

const formatCoordinate = (value) => Number(value).toFixed(6);

function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position);
  }, [map, position]);

  return null;
}

function LocationMarker({ position, onChange }) {
  useMapEvents({
    click(event) {
      onChange({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return (
    <Marker
      position={position}
      draggable
      eventHandlers={{
        dragend: (event) => {
          const { lat, lng } = event.target.getLatLng();
          onChange({ lat, lng });
        },
      }}
    >
      <Popup>
        Selected location
        <br />
        {formatCoordinate(position[0])}, {formatCoordinate(position[1])}
      </Popup>
    </Marker>
  );
}

const LocationPickerMap = ({ value, onChange, height = '320px' }) => {
  const position = value || DEFAULT_CENTER;

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border dark:border-gray-700">
      <MapContainer center={position} zoom={13} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} onChange={onChange} />
        <RecenterMap position={position} />
      </MapContainer>
    </div>
  );
};

export default LocationPickerMap;
