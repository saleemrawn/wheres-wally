import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { TimerDisplay } from "./timer-display";

describe("TimerDisplay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows zero before the clock starts", () => {
    render(<TimerDisplay isRunning={false} />);

    expect(screen.queryByText("00:00:00")).not.toBeNull();
  });

  it("counts up while running", () => {
    render(<TimerDisplay isRunning={true} />);

    act(() => vi.advanceTimersByTime(3000));

    expect(screen.queryByText("00:00:03")).not.toBeNull();
  });

  it("stops counting when it stops running", () => {
    const { rerender } = render(<TimerDisplay isRunning={true} />);
    act(() => vi.advanceTimersByTime(2000));

    rerender(<TimerDisplay isRunning={false} />);
    act(() => vi.advanceTimersByTime(5000));

    expect(screen.queryByText("00:00:02")).not.toBeNull();
  });

  it("clears its interval when unmounted", () => {
    const { unmount } = render(<TimerDisplay isRunning={true} />);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
