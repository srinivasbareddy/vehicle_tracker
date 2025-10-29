import React from "react";
import VehicleMap from "./components/VehicleMap";
import "./styles/index.css";

/**
 * App Component
 * Entry point for rendering the vehicle simulation map.
 */
function App() {
  return (
    <div className="App">
      <VehicleMap />
    </div>
  );
}

export default App;
