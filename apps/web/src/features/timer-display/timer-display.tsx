import { useEffect, useState } from "react";
import { formatTime } from "../../utils/number";
import { Flex, Text } from "@radix-ui/themes";

// The display only shows whole seconds, so a few ticks a second is plenty
const TICK_MS = 250;

interface TimerDisplayProps {
  // Counts from 0 when this becomes true and freezes when it becomes false.
  // Remount it (change its key) to start again from 0.
  isRunning: boolean;
}

// For display only: the official time is measured by the server
const TimerDisplay = ({ isRunning }: TimerDisplayProps) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!isRunning) return;

    const startedAt = Date.now();
    const id = setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, TICK_MS);

    return () => clearInterval(id);
  }, [isRunning]);

  return (
    <Flex
      justify={"center"}
      align={"center"}
      gap={"2"}
      className="w-full border-r border-r-white"
    >
      <Text className="text-blue-950 md:text-xl">Time</Text>
      <Text className="font-bold text-blue-950 md:text-xl">
        {formatTime(elapsedMs)}
      </Text>
    </Flex>
  );
};

export { TimerDisplay };
