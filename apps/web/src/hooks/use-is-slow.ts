import { useEffect, useState } from "react";

const SLOW_DELAY_MS = 4_000;

// True once loading has gone on long enough that the user needs a reason
const useIsSlow = (isLoading: boolean): boolean => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isLoading) return;

    const timer = setTimeout(() => setIsSlow(true), SLOW_DELAY_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isLoading]);

  return isLoading && isSlow;
};

export { useIsSlow };
