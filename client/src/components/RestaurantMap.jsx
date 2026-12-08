import L from 'leaflet';
import {MapContainer, Marker, Popup, TileLayer} from 'react-leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';

const restaurantCoordinates = [60.2573189, 24.8462191];
const restaurantIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

/**
 * Displays the restaurant's location on an interactive map.
 *
 * @returns {JSX.Element} The restaurant map.
 */
function RestaurantMap() {
  return (
    <MapContainer
      center={restaurantCoordinates}
      zoom={16}
      scrollWheelZoom={false}
      aria-label="Map showing RaffiAla at Leiritie 6, Vantaa"
      className="z-0 h-72 w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={restaurantCoordinates} icon={restaurantIcon}>
        <Popup>RaffiAla, Leiritie 6, 01600 Vantaa</Popup>
      </Marker>
    </MapContainer>
  );
}

export default RestaurantMap;
