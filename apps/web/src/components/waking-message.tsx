import { useIsSlow } from "../hooks/use-is-slow";

type WakingMessageProps = { isLoading: boolean };

const WakingMessage = ({ isLoading }: WakingMessageProps) => {
  const isSlow = useIsSlow(isLoading);
  if (!isSlow) return null;

  return <>Waking up the server. This can take about a minute.</>;
};

export { WakingMessage };
