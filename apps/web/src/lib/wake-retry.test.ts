import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError } from "axios";
import type { AxiosResponse } from "axios";
import { MAX_RETRIES, RETRY_DELAY_MS, retryWhileWaking } from "./wake-retry";

const networkError = () => new AxiosError("Network Error", "ERR_NETWORK");

const statusError = (status: number) =>
  new AxiosError("Failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
  } as AxiosResponse);

// Fails with the given errors in turn, then succeeds
const createRequest = (errors: Error[]) => {
  const request = vi.fn<() => Promise<string>>().mockResolvedValue("ok");
  errors.forEach((error) => request.mockRejectedValueOnce(error));
  return request;
};

describe("retryWhileWaking", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ["a network error", networkError],
    ["a 502", () => statusError(502)],
    ["a 503", () => statusError(503)],
    ["a 504", () => statusError(504)],
  ])("retries after %s", async (_, createError) => {
    const request = createRequest([createError(), createError()]);

    const response = retryWhileWaking(request);
    await vi.advanceTimersByTimeAsync(2 * RETRY_DELAY_MS);

    expect(await response).toBe("ok");
    expect(request).toHaveBeenCalledTimes(3);
  });

  it.each([400, 404, 429, 500])(
    "does not retry a %i from the API itself",
    async (status) => {
      const request = createRequest([statusError(status)]);

      await expect(retryWhileWaking(request)).rejects.toThrow("Failed");
      expect(request).toHaveBeenCalledTimes(1);
    },
  );

  it("does not retry an error that isn't from a request", async () => {
    const request = createRequest([new TypeError("Bug")]);

    await expect(retryWhileWaking(request)).rejects.toThrow("Bug");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("fails straight away when the device is offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const request = createRequest([networkError()]);

    await expect(retryWhileWaking(request)).rejects.toThrow("Network Error");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("gives up after the last retry", async () => {
    const request = createRequest(
      Array.from({ length: MAX_RETRIES + 1 }, networkError),
    );

    const result = expect(retryWhileWaking(request)).rejects.toThrow(
      "Network Error",
    );
    await vi.advanceTimersByTimeAsync(MAX_RETRIES * RETRY_DELAY_MS);

    await result;
    expect(request).toHaveBeenCalledTimes(MAX_RETRIES + 1);
  });
});
