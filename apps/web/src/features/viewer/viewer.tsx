import { useRef, useState, type MouseEvent } from "react";
import {
  TransformWrapper,
  TransformComponent,
  useControls,
} from "react-zoom-pan-pinch";
import { VIEWER_ASSETS } from "./viewer-assets";
import { Box, Button, Flex } from "@radix-ui/themes";
import {
  ZoomIn as MagPlus,
  ZoomOut as MagMinus,
  RotateCcw,
  Check,
} from "lucide-react";
import "./viewer.css";
import type {
  Coordinate,
  ImageSize,
  ViewerContainerProps,
  ViewerProps,
} from "./viewer-types";
import {
  getMarkerPosition,
  isViewerAssetKey,
  toImageCoordinates,
} from "./viewer-utils";

const MARKER_SIZE = 48;
// Phones shrink the illustration to fit the screen, so characters need a deep
// zoom before they are big enough to see and tap
const MAX_ZOOM = 5;

interface ViewerMarkerProps {
  coordinate: Coordinate;
  imageSize: ImageSize;
}

const ViewerMarker = ({ coordinate, imageSize }: ViewerMarkerProps) => {
  return (
    <Flex
      justify={"center"}
      align={"center"}
      className={
        "absolute z-10 -translate-1/2 bg-green-600/80 border-3 border-white rounded-full shadow-xl/80"
      }
      style={{
        ...getMarkerPosition(coordinate, imageSize),
        width: `${MARKER_SIZE}px`,
        height: `${MARKER_SIZE}px`,
      }}
    >
      <Check strokeWidth={"3"} className="text-white" />
    </Flex>
  );
};

const ViewerControls = () => {
  const { zoomIn, zoomOut, resetTransform } = useControls();

  return (
    <Flex
      direction={"column"}
      gap={"2"}
      className="absolute right-0 bottom-0 mr-4 mb-4 z-10 hidden! lg:flex!"
    >
      <Button
        onClick={(event) => {
          event.stopPropagation();
          zoomIn();
        }}
        className="bg-white! w-12! h-12! shadow-xl/60!"
      >
        <MagPlus className="text-black" />
      </Button>
      <Button
        onClick={(event) => {
          event.stopPropagation();
          zoomOut();
        }}
        className="bg-white! w-12! h-12! shadow-xl/60!"
      >
        <MagMinus className="text-black" />
      </Button>
      <Button
        onClick={(event) => {
          event.stopPropagation();
          resetTransform();
        }}
        className="bg-white! w-12! h-12! shadow-xl/60!"
      >
        <RotateCcw className="text-black" />
      </Button>
    </Flex>
  );
};

const ViewerContainer = ({
  children,
  isPanning,
  onClick,
}: ViewerContainerProps) => {
  return (
    <Box
      height={"100%"}
      className="viewer relative bg-white overflow-hidden"
      onClick={onClick}
      style={{
        cursor: isPanning ? "grabbing" : "pointer",
      }}
    >
      {children}
    </Box>
  );
};

const Viewer = ({ token, ref, markers, onClick }: ViewerProps) => {
  const [isPanning, setIsPanning] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const wasDragging = useRef(false);

  const handleContainerClick = (event: MouseEvent<HTMLDivElement>) => {
    if (wasDragging.current) {
      wasDragging.current = false;
      return;
    }

    const image = imageRef.current;
    if (image === null) return;

    const coordinates = toImageCoordinates(
      { x: event.clientX, y: event.clientY },
      image.getBoundingClientRect(),
      { width: image.naturalWidth, height: image.naturalHeight },
    );
    if (coordinates !== null) onClick(coordinates);
  };

  const handlePanningStart = () => {
    wasDragging.current = false;
    setIsPanning(true);
  };

  const handlePanning = () => {
    wasDragging.current = true;
  };

  const handlePanningStop = () => {
    setIsPanning(false);
  };

  return (
    <ViewerContainer onClick={handleContainerClick} isPanning={isPanning}>
      <TransformWrapper
        ref={ref}
        initialScale={1}
        minScale={1}
        maxScale={MAX_ZOOM}
        limitToBounds={true}
        onPanningStart={handlePanningStart}
        onPanning={handlePanning}
        onPanningStop={handlePanningStop}
        doubleClick={{ disabled: true }}
      >
        <ViewerControls />

        <Box className="h-full relative">
          <TransformComponent>
            <div className="viewer-image">
              {isViewerAssetKey(token) && (
                <img
                  ref={imageRef}
                  src={VIEWER_ASSETS[token]}
                  alt=""
                  className="cursor-pointer"
                  onLoad={(event) =>
                    setImageSize({
                      width: event.currentTarget.naturalWidth,
                      height: event.currentTarget.naturalHeight,
                    })
                  }
                />
              )}

              {imageSize !== null &&
                markers.map((marker) => (
                  <ViewerMarker
                    key={marker.id}
                    coordinate={marker.coordinates}
                    imageSize={imageSize}
                  />
                ))}
            </div>
          </TransformComponent>
        </Box>
      </TransformWrapper>
    </ViewerContainer>
  );
};

export { Viewer };
