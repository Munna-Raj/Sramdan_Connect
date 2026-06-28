import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapBounds({ campaigns }) {
  const map = useMap();
  useEffect(() => {
    if (campaigns?.length > 0) {
      const bounds = L.latLngBounds(
        campaigns.map((c) => [c.latitude, c.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [campaigns, map]);
  return null;
}

const CampaignMap = ({ campaigns = [], center = [27.7172, 85.324], zoom = 12, height = '400px' }) => (
  <div style={{ height }} className="rounded-xl overflow-hidden border dark:border-gray-700">
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {campaigns.map((campaign) => (
        <Marker
          key={campaign._id}
          position={[campaign.latitude, campaign.longitude]}
          icon={greenIcon}
        >
          <Popup>
            <div className="p-1">
              <h4 className="font-bold text-sm">{campaign.title}</h4>
              <p className="text-xs text-gray-600">{campaign.district}</p>
              <p className="text-xs capitalize mt-1">Status: {campaign.status}</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${campaign.latitude},${campaign.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline mt-1 inline-block"
              >
                Get Directions
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
      {campaigns.length > 0 && <MapBounds campaigns={campaigns} />}
    </MapContainer>
  </div>
);

export default CampaignMap;
