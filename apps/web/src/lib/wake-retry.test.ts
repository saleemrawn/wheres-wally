import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import axios, { AxiosError } from "axios";
import type { AxiosAdapter, AxiosResponse } from "axios";
import { MAX_RETRIES, RETRY_DELAY_MS, retryWhileWaking } from "./wake-retry";

const networkError = () => new AxiosError("Network Error", "ERR_NETWORK");

const statusError = (status: number) =>
  new AxiosError("Failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
  } as AxiosResponse);

// Fails with the given errors in turn, then succeeds
const createClient = (errors: AxiosError[]) => {
  const pending = [...errors];
  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    const error = pending.shift();
    if (error) {
      error.config = config;
      throw error;
    }
    return { data: "ok", status: 200, statusText: "OK", headers: {}, config };
  });
  const client = axios.create({ adapter });
  retryWhileWaking(client);
  return { client, adapter };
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
    ["a 503", () => statusError(503)],
  ])("retries a GET after %s", async (_, createError) => {
    const { client, adapter } = createClient([createError(), createError()]);

    const response = client.get("/characters");
    await vi.advanceTimersByTimeAsync(2 * RETRY_DELAY_MS);

    expect((await response).data).toBe("ok");
    expect(adapter).toHaveBeenCalledTimes(3);
  });

  it("does not retry a POST", async () => {
    const { client, adapter } = createClient([networkError()]);

    await expect(client.post("/games")).rejects.toThrow("Network Error");
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("does not retry an error from the API itself", async () => {
    const { client, adapter } = createClient([statusError(500)]);

    await expect(client.get("/characters")).rejects.toThrow("Failed");
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("gives up after the last retry", async () => {
    const { client, adapter } = createClient(
      Array.from({ length: MAX_RETRIES + 1 }, networkError),
    );

    const result = expect(client.get("/characters")).rejects.toThrow(
      "Network Error",
    );
    await vi.advanceTimersByTimeAsync(MAX_RETRIES * RETRY_DELAY_MS);

    await result;
    expect(adapter).toHaveBeenCalledTimes(MAX_RETRIES + 1);
  });
});
