import { createRoot } from "react-dom/client";
import App from "./App";
import "leaflet/dist/leaflet.css";


createRoot(document.querySelector("#content")).render(<App />);