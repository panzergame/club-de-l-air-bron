import * as React from "react"
import { MapContainer, TileLayer, Marker } from "react-leaflet"

type PlaceMapProps = {
  latitude: number
  longitude: number
}

// Zoom 16 shows the street and its surroundings; OpenStreetMap has no tiles past 19. The scroll
// wheel is off so that scrolling the page over the map does not zoom it.
const PlaceMap: React.FC<PlaceMapProps> = ({ latitude, longitude }) => (
  <MapContainer
    style={{ height: "360px", borderRadius: "8px" }}
    center={[latitude, longitude]}
    zoom={16}
    scrollWheelZoom={false}
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    <Marker position={[latitude, longitude]} />
  </MapContainer>
)

export default PlaceMap
