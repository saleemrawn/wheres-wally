import type { AxiosError, AxiosInstance } from "axios";
import axiosRetry, { isNetworkError } from "axios-retry";

// The production API sleeps when idle and takes about a minute to wake up.
// Until then the host may answer with a 502-504, which the browser reports as
// a network error because the host's own responses have no CORS headers.
const RETRY_DELAY_MS = 5_000;
const MAX_RETRIES = 18;
const WAKING_STATUSES: readonly number[] = [502, 503, 504];

const isWakingError = (error: AxiosError): boolean =>
  isNetworkError(error) ||
  WAKING_STATUSES.includes(error.response?.status ?? 0);

// Reads only: a repeated POST could start a second game or resubmit a guess
const isRetryable = (error: AxiosError): boolean =>
  error.config?.method === "get" && isWakingError(error);

const retryWhileWaking = (client: AxiosInstance): void => {
  axiosRetry(client, {
    retries: MAX_RETRIES,
    retryDelay: () => RETRY_DELAY_MS,
    retryCondition: isRetryable,
  });
};

export { retryWhileWaking, MAX_RETRIES, RETRY_DELAY_MS };
