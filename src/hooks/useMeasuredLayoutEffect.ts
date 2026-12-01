import { useLayoutEffect, type DependencyList, type RefObject } from 'react';

// ScrollTrigger must not register against a detached or zero-size route node.
// Leave normal HTML visible while layout settles; initialise once it is measurable.
export function useMeasuredLayoutEffect(
  root: RefObject<HTMLElement | null>,
  setup: () => void | (() => void),
  dependencies: DependencyList,
) {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    let disposed = false;
    let started = false;
    let cleanup: void | (() => void);
    let observer: ResizeObserver | undefined;
    const start = () => {
      if (disposed || started || !element.isConnected || !element.clientWidth || !element.clientHeight) return;
      started = true;
      observer?.disconnect();
      cleanup = setup();
    };
    start();
    let frame = 0;
    if (!started) {
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(start);
        observer.observe(element);
      }
      frame = requestAnimationFrame(start);
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      cleanup?.();
    };
  }, [root, ...dependencies]);
}
