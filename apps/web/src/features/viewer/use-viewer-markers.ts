import { useRef, useState } from "react";
import type { Coordinate, Marker } from "./viewer-types";

const useViewerMarkers = () => {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const markerId = useRef(1);

  const addMarker = (coordinates: Coordinate) => {
    // Read the id now: the updater runs later, after the increment
    const id = markerId.current;
    markerId.current += 1;
    setMarkers((prev) => [...prev, { id, coordinates }]);
  };

  const resetMarkers = () => {
    setMarkers([]);
    markerId.current = 1;
  };

  return { markers, addMarker, resetMarkers };
};

export { useViewerMarkers };
