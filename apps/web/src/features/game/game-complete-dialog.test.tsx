import { describe, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Theme } from "@radix-ui/themes";
import { GameCompleteDialog } from "./game-complete-dialog";

type DialogProps = ComponentProps<typeof GameCompleteDialog>;

const renderDialog = (props: Partial<DialogProps>) =>
  render(
    <Theme>
      <MemoryRouter>
        <GameCompleteDialog
          isOpen={true}
          timeMs={null}
          hasTimeError={false}
          onPlayAgain={vi.fn()}
          {...props}
        />
      </MemoryRouter>
    </Theme>,
  );

describe("GameCompleteDialog", () => {
  it("shows the time recorded by the server", () => {
    renderDialog({ timeMs: (1 * 60 + 23) * 1000 + 999 });

    expect(screen.queryByText("00:01:23")).not.toBeNull();
  });

  it("shows that the time is being recorded while waiting for the server", () => {
    renderDialog({ timeMs: null });

    expect(screen.queryByText("Recording your time…")).not.toBeNull();
  });

  it("says so when the time could not be recorded", () => {
    renderDialog({ timeMs: null, hasTimeError: true });

    expect(
      screen.queryByText("Your time couldn't be recorded."),
    ).not.toBeNull();
    expect(screen.queryByText("Recording your time…")).toBeNull();
  });
});
