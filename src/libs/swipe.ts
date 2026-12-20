import { onCleanup } from "solid-js";

export const onSwipe = (
  callback: (swipeDirection: "left" | "right") => void,
): ((element: HTMLElement) => void) => {
  let initialX: number | null = null;
  let initialY: number | null = null;
  let element: HTMLElement | undefined;

  function startTouch(e: TouchEvent) {
    initialX = e.touches[0].clientX;
    initialY = e.touches[0].clientY;
  }

  function moveTouch(e: TouchEvent) {
    if (initialX === null || initialY === null) {
      return;
    }

    const diffX = initialX - e.touches[0].clientX;
    const diffY = initialY - e.touches[0].clientY;
    initialX = null;
    initialY = null;

    if (Math.abs(diffX) > Math.abs(diffY)) {
      // sliding horizontally
      e.preventDefault();
      callback(diffX > 0 ? "left" : "right");
    }
  }

  onCleanup(() => {
    if (element) {
      element.removeEventListener("touchstart", startTouch, false);
      element.removeEventListener("touchmove", moveTouch, false);
    }
  });

  return (el: HTMLElement) => {
    element = el;
    el.addEventListener("touchstart", startTouch, false);
    el.addEventListener("touchmove", moveTouch, false);
  };
};
