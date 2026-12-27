import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Loading } from "./loading";

const LOAD_DELAY_MS = 400;
const SLOW_DELAY_MS = 4_000;

describe("Loading", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the loading status while loading", () => {
    render(<Loading isLoading={true} />);

    expect(screen.queryByRole("status", { name: "Loading" })).not.toBeNull();
  });

  it("hides the loading status shortly after loading finishes", () => {
    const { rerender } = render(<Loading isLoading={true} />);

    rerender(<Loading isLoading={false} />);
    act(() => vi.advanceTimersByTime(LOAD_DELAY_MS));

    expect(screen.queryByRole("status")).toBeNull();
  });

  it("explains the wait only once loading is slow", () => {
    render(<Loading isLoading={true} />);
    expect(screen.queryByText(/waking up the server/i)).toBeNull();

    act(() => vi.advanceTimersByTime(SLOW_DELAY_MS));

    expect(screen.queryByText(/waking up the server/i)).not.toBeNull();
  });

  it("drops the explanation when loading finishes", () => {
    const { rerender } = render(<Loading isLoading={true} />);
    act(() => vi.advanceTimersByTime(SLOW_DELAY_MS));

    rerender(<Loading isLoading={false} />);

    expect(screen.queryByText(/waking up the server/i)).toBeNull();
  });

  it("stays hidden after a second loading cycle", () => {
    const { rerender } = render(<Loading isLoading={true} />);
    rerender(<Loading isLoading={false} />);
    act(() => vi.advanceTimersByTime(LOAD_DELAY_MS));

    rerender(<Loading isLoading={true} />);
    rerender(<Loading isLoading={false} />);
    act(() => vi.advanceTimersByTime(LOAD_DELAY_MS));

    expect(screen.queryByRole("status")).toBeNull();
  });
});
