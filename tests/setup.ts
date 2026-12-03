import '@testing-library/jest-dom/vitest'

// happy-dom's Animation.cancel() rejects the current `finished` promise with an AbortError but,
// unlike browsers, leaves it unhandled. Web Animations 1 ("cancel an animation") sets its
// [[PromiseIsHandled]] slot, so cancelling never raises an unhandled rejection. motion stops a
// running WAAPI animation by cancelling it (e.g. when a component unmounts mid-animation), so
// without this every such unmount fails the run. Attaching a no-op handler is how script marks a
// promise handled; anyone awaiting `finished` still receives the AbortError.
// happy-dom 21.0.4 also skips step 1.4 (a fresh pending `finished` after cancel); motion never
// reads `finished` after cancelling, so that gap is harmless here.
// Remove this shim once happy-dom marks the cancelled `finished` handled: delete it, and
// tests/unit/test-environment.test.ts will then pass on happy-dom alone (tracked in #66).
const cancelAnimation = Animation.prototype.cancel
Animation.prototype.cancel = function cancel(this: Animation): void {
  this.finished.catch(() => undefined)
  cancelAnimation.call(this)
}
