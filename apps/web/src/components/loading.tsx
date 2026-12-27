import { useEffect, useState, useRef } from "react";
import { Box, Text } from "@radix-ui/themes";
import { WakingMessage } from "./waking-message";

// Keeps the overlay up briefly after loading so it doesn't flash
const HIDE_DELAY_MS = 400;

type LoadingProps = { isLoading: boolean };

const Loading = ({ isLoading }: LoadingProps) => {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    if (!isLoading) {
      timerRef.current = setTimeout(() => {
        setVisible(false);
      }, HIDE_DELAY_MS);
    }

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isLoading]);

  return (
    <Box
      role="status"
      aria-label="Loading"
      aria-hidden={!visible}
      className="fixed inset-0 transition-opacity duration-1000 ease flex! flex-col gap-6 justify-center items-center bg-blue-400 z-20"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <Box className="loader font-sniglet text-4xl md:text-5xl text-white [clip-path:inset(0_1.5ch_-1ch_0)] animate-l4 before:content-['Loading._._.']"></Box>
      <Text align="center" size="5" className="px-4 text-white">
        <WakingMessage isLoading={isLoading} />
      </Text>
    </Box>
  );
};

export { Loading };
