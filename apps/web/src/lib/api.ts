import axios from "axios";
import type { AxiosInstance, AxiosResponse } from "axios";
import { retryWhileWaking } from "./wake-retry";

// Local dev reads VITE_API_URL from apps/web/.env.development; other builds
// must set it, so fail loudly rather than call relative URLs.
const getApiBaseUrl = (env: { VITE_API_URL?: string }): string => {
  const url = env.VITE_API_URL;
  if (!url) {
    throw new Error(
      "VITE_API_URL is not set. Add it to apps/web/.env.<mode> or the build environment.",
    );
  }
  return url;
};

// The requests the app makes. Only GETs wait for a sleeping API.
const createApi = (client: AxiosInstance) => ({
  get: <T>(url: string): Promise<AxiosResponse<T>> =>
    retryWhileWaking(() => client.get<T>(url)),
  post: <T>(url: string, body?: unknown): Promise<AxiosResponse<T>> =>
    client.post<T>(url, body),
});

const api = createApi(
  axios.create({ baseURL: getApiBaseUrl(import.meta.env) }),
);

export { api, createApi, getApiBaseUrl };
