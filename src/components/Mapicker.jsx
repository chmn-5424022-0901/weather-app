import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { useState } from "react";
import L from "leaflet";
import pin from "../assets/pin.png"; // ← パス注意

const pinIcon = new L.Icon({
  iconUrl: pin,
  iconSize: [30, 45],
  iconAnchor: [15, 45],
  popupAnchor: [0, -45],
});

function ClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng);
    },
  });
  return null;
}

export default function Mapicker({ onSelect }) {
  // ✅ marker はここで定義されている必要がある
  const [marker, setMarker] = useState(null);

  return (
    <MapContainer
      center={[35.681236, 139.767125]}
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

      {/* ✅ marker を使うのは、この中だけ */}
      {marker && (
        <Marker
          position={[marker.lat, marker.lng]}
          icon={pinIcon}
        >
          <Popup>
            緯度: {marker.lat.toFixed(3)} <br />
            経度: {marker.lng.toFixed(3)}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
