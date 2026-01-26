import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { useState } from "react";

function ClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng);
    },
  });
  return null;
}

export default function MapPicker({ onSelect }) {
  const [marker, setMarker] = useState(null);

  return (
    <MapContainer
      center={[35.681236, 139.767125]} // 東京駅
      zoom={5}
      style={{ height: "350px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <ClickHandler
        onSelect={(latlng) => {
          setMarker(latlng);
          onSelect(latlng);
        }}
      />

      {marker && (
        <Marker position={[marker.lat, marker.lng]}>
          <Popup>
            緯度: {marker.lat.toFixed(3)} <br />
            経度: {marker.lng.toFixed(3)}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
