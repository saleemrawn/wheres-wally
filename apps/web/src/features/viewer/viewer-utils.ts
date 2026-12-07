import { VIEWER_ASSETS } from "./viewer-assets";
import type { Coordinate, ImageSize, ViewerAssetKey } from "./viewer-types";

type ImageRect = Pick<DOMRect, "left" | "top" | "width" | "height">;

const isViewerAssetKey = (token: string): token is ViewerAssetKey => {
  return Object.hasOwn(VIEWER_ASSETS, token);
};

// Converts a click (client pixels) into the illustration's own pixels, which
// the database's bounding boxes use. The image's on-screen rect already
// reflects pan, zoom and responsive scaling, so one ratio covers all three.
// Returns null for a click outside the image.
const toImageCoordinates = (
  point: Coordinate,
  rect: ImageRect,
  natural: ImageSize,
): Coordinate | null => {
  if (rect.width === 0 || rect.height === 0) return null;

  const offsetX = point.x - rect.left;
  const offsetY = point.y - rect.top;
  const isInside =
    offsetX >= 0 &&
    offsetY >= 0 &&
    offsetX <= rect.width &&
    offsetY <= rect.height;
  if (!isInside) return null;

  return {
    x: Math.round((offsetX * natural.width) / rect.width),
    y: Math.round((offsetY * natural.height) / rect.height),
  };
};

// Places a marker as a percentage of the image, so it stays on the same
// spot whatever size the image is drawn at.
const getMarkerPosition = (
  coordinate: Coordinate,
  natural: ImageSize,
): { left: string; top: string } => ({
  left: `${(coordinate.x / natural.width) * 100}%`,
  top: `${(coordinate.y / natural.height) * 100}%`,
});

export { isViewerAssetKey, toImageCoordinates, getMarkerPosition };
