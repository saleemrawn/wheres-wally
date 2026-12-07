import axios from "axios";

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

const api = axios.create({ baseURL: getApiBaseUrl(import.meta.env) });

export { api, getApiBaseUrl };
