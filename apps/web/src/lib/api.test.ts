import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import axios, { AxiosError } from "axios";
import type { AxiosAdapter } from "axios";
import { createApi, getApiBaseUrl } from "./api";
import { RETRY_DELAY_MS } from "./wake-retry";

describe("getApiBaseUrl", () => {
  it("returns VITE_API_URL", () => {
    expect(getApiBaseUrl({ VITE_API_URL: "http://localhost:8080/api" })).toBe(
      "http://localhost:8080/api",
    );
  });

  it.each([
    ["missing", {}],
    ["empty", { VITE_API_URL: "" }],
  ])("throws when VITE_API_URL is %s", (_, env) => {
    expect(() => getApiBaseUrl(env)).toThrow("VITE_API_URL is not set");
  });
});

describe("createApi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Fails once, as if the API were asleep, then succeeds
  const createSleepingApi = () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementation(async (config) => ({
        data: "ok",
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      }))
      .mockRejectedValueOnce(new AxiosError("Network Error", "ERR_NETWORK"));
    return { api: createApi(axios.create({ adapter })), adapter };
  };

  it("retries a GET until the API is awake", async () => {
    const { api, adapter } = createSleepingApi();

    const response = api.get("/characters");
    await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS);

    expect((await response).data).toBe("ok");
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it("does not retry a POST, which could start a second game", async () => {
    const { api, adapter } = createSleepingApi();

    await expect(api.post("/games")).rejects.toThrow("Network Error");
    await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS);

    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
