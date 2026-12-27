import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, render } from "@testing-library/react";
import type { ReactZoomPanPinchContentRef } from "react-zoom-pan-pinch";
import { Viewer } from "./viewer";
import viewerCss from "./viewer.css?raw";

const renderViewer = () => {
  const { container } = render(
    <Viewer token="toysToysToys" ref={null} markers={[]} onClick={() => {}} />,
  );
  const wrapper = container.querySelector(".react-transform-wrapper");
  const content = container.querySelector(".react-transform-component");
  if (wrapper === null || content === null) {
    throw new Error("the viewer did not render its pan and zoom elements");
  }
  return { wrapper, content };
};

// react-zoom-pan-pinch adds its own <style> to the end of <head> when it
// loads. In a production build that is after our stylesheet, so our rules must
// win without relying on order. If they lose, the wrapper grows to fit the
// image and there is nothing to drag.
describe("Viewer styles when the library's styles load last", () => {
  const style = document.createElement("style");

  beforeEach(() => {
    style.textContent = viewerCss;
    document.head.prepend(style);
  });

  afterEach(() => {
    style.remove();
  });

  it("keeps the wrapper the size of its container", () => {
    const { wrapper } = renderViewer();

    const { width, height } = getComputedStyle(wrapper);

    expect({ width, height }).toEqual({ width: "100%", height: "100%" });
  });

  it("lets the image fill the wrapper's height", () => {
    const { content } = renderViewer();

    const { width, height } = getComputedStyle(content);

    expect({ width, height }).toEqual({ width: "max-content", height: "100%" });
  });
});

describe("Viewer zoom limit", () => {
  it("stops zooming in at 5x", () => {
    const ref = createRef<ReactZoomPanPinchContentRef>();
    render(
      <Viewer token="toysToysToys" ref={ref} markers={[]} onClick={() => {}} />,
    );

    // A step far past the limit, with no animation
    act(() => {
      void ref.current?.zoomIn(10, 0);
    });

    expect(ref.current?.instance.state.scale).toBe(5);
  });
});
