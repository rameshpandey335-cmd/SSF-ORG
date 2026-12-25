// Older browsers and some in-app webviews ship without IntersectionObserver,
// which framer-motion's whileInView needs. Without it the route throws instead
// of rendering, so fall back to reporting every observed element as in view:
// content still appears, just without the scroll reveal.
if (typeof window !== 'undefined') {
  if (!('IntersectionObserver' in window)) {
    class ImmediateIntersectionObserver {
      constructor(callback) {
        this.callback = callback;
      }
      observe(target) {
        const rect = typeof target.getBoundingClientRect === 'function'
          ? target.getBoundingClientRect()
          : {};
        const entry = {
          target,
          isIntersecting: true,
          intersectionRatio: 1,
          boundingClientRect: rect,
          intersectionRect: rect,
          rootBounds: null,
          time: Date.now(),
        };
        setTimeout(() => this.callback([entry], this), 0);
      }
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    }
    window.IntersectionObserver = ImmediateIntersectionObserver;
  }

  if (!('ResizeObserver' in window)) {
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
}

export {};
