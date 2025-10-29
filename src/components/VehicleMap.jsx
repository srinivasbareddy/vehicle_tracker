import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/**
 * Custom vehicle marker icon configuration.
 * Using a car icon for visual clarity on the map.
 */
const vehicleIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [40, 40],    // width, height of icon
  iconAnchor: [20, 40],  // anchor point for accurate placement
});

const AnimatedMarker = ({ position, icon }) => {
  const map = useMap();
  const markerRef = useRef(null);

  useEffect(() => {
    if (markerRef.current) {
      // Smoothly pan map to the new position
      map.panTo(position, { animate: true, duration: 1.0 });

      // Animate marker position
      markerRef.current.setLatLng(position);
    }
  }, [position, map]);

  return <Marker position={position} icon={icon} ref={markerRef} />;
};

const VehicleMap = () => {
  // --- State Management ---
  const [routeData, setRouteData] = useState([]);       // Array of [lat, lng] coordinates
  const [currentIndex, setCurrentIndex] = useState(0);  // Current vehicle position index
  const [isPlaying, setIsPlaying] = useState(false);    // Play/Pause simulation state

  // useRef to hold the interval ID (prevents re-renders)
  const intervalRef = useRef(null);

  /**
   * Fetch route data asynchronously from /public/routeData.json
   * This simulates fetching data from an external API.
   */
  useEffect(() => {
    const fetchRouteData = async () => {
      try {
        const response = await fetch("/routeData.json");
        if (!response.ok) throw new Error("Failed to load route data");
        const data = await response.json();
        setRouteData(data); // Save route in state
      } catch (error) {
        console.error("Error fetching route data:", error);
      }
    };

    fetchRouteData();
  }, []);

  /**
   * Handles simulation playback using setInterval().
   * Moves the vehicle along the route at a fixed interval (1s).
   */
  useEffect(() => {
    // If paused or data unavailable, stop simulation
    if (!isPlaying || routeData.length === 0) {
      clearInterval(intervalRef.current);
      return;
    }

    // Start or resume the simulation
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        // Move to the next point if available
        if (prev < routeData.length - 1) return prev + 1;

        // Stop at the end of route
        clearInterval(intervalRef.current);
        return prev;
      });
    }, 1000); // Update every 1 second

    // Cleanup interval on component unmount or dependencies change
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, routeData]);

  // --- Button Handlers ---

  /** Toggles the play/pause simulation state */
  const handlePlayPause = () => setIsPlaying((prev) => !prev);

  /** Resets the simulation to the starting position */
  const handleReset = () => {
    clearInterval(intervalRef.current);
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  // --- Derived State ---
  const currentPosition =
    routeData.length > 0 ? routeData[currentIndex] : [17.3850, 78.4867]; // Default fallback
  const traveledPath =
    routeData.length > 0 ? routeData.slice(0, currentIndex + 1) : [];     // Partial route line

  // --- Render Section ---
  return (
    <div className="h-screen w-full font-sans">
      <h2 className="text-center text-xl font-semibold py-3">
        🚗 Vehicle Movement on a Map
      </h2>

      {/* --- Control Panel (Tailwind CSS) --- */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-3 mb-3">
        {/* Play / Pause Button */}
        <button
          onClick={handlePlayPause}
          className={`px-5 py-2 rounded-md text-white font-medium transition ${
            isPlaying
              ? "bg-yellow-500 hover:bg-yellow-600"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isPlaying ? "Pause" : "Start"}
        </button>

        {/* Reset Button */}
        <button
          onClick={handleReset}
          className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition"
        >
          Reset
        </button>

        {/* Display Live Coordinates */}
        <div className="bg-gray-100 px-4 py-2 rounded-md shadow-sm text-sm text-gray-800">
          <span className="font-semibold">Lat:</span>{" "}
          {currentPosition[0].toFixed(4)} |{" "}
          <span className="font-semibold">Lng:</span>{" "}
          {currentPosition[1].toFixed(4)}
        </div>
      </div>

      {/* --- Map Display Section --- */}
      <div className="w-full h-[85vh]">
        <MapContainer
          center={currentPosition} // Initial map center
          zoom={13}                // Default zoom level
          className="h-full w-full"
        >
          {/* Base map tiles from OpenStreetMap */}
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />

          {/* Dynamic blue line representing traveled route */}
          {traveledPath.length > 1 && (
            <Polyline positions={traveledPath} color="blue" weight={4} />
          )}

          {/* Smoothly animated moving marker */}
          <AnimatedMarker position={currentPosition} icon={vehicleIcon} />  
        </MapContainer>
      </div>
    </div>
  );
};

export default VehicleMap;
