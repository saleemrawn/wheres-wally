import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useApiQuery } from "./use-api-query";
import { ApiError } from "../utils/error";

// A promise the test settles by hand, to check the state in between
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe("useApiQuery", () => {
  it("starts loading with the initial data", () => {
    const { promise } = deferred<string[]>();
    const query = () => promise;

    const { result } = renderHook(() => useApiQuery(query, []));

    expect(result.current).toEqual({ data: [], isLoading: true, error: null });
  });

  it("returns the data once the query resolves", async () => {
    const query = () => Promise.resolve(["wally", "wenda"]);

    const { result } = renderHook(() => useApiQuery(query, []));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toEqual({
      data: ["wally", "wenda"],
      isLoading: false,
      error: null,
    });
  });

  it("keeps the initial data and returns the error when the query fails", async () => {
    const query = () => Promise.reject(new Error("boom"));

    const { result } = renderHook(() => useApiQuery(query, []));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeInstanceOf(ApiError);
  });

  it("ignores a response that arrives after unmount", async () => {
    const { promise, resolve } = deferred<string[]>();
    const query = () => promise;

    const { result, unmount } = renderHook(() => useApiQuery(query, []));
    unmount();
    resolve(["wally"]);
    await promise;

    expect(result.current).toEqual({ data: [], isLoading: true, error: null });
  });
});
