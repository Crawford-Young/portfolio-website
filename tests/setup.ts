import '@testing-library/jest-dom/vitest'

// happy-dom's Animation.cancel() rejects the current `finished` promise with an AbortError but,
// unlike browsers, leaves it unhandled. Web Animations 1 ("cancel an animation") sets its
// [[PromiseIsHandled]] slot, so cancelling never raises an unhandled rejection. motion stops a
// running WAAPI animation by cancelling it (e.g. when a component unmounts mid-animation), so
// without this every such unmount fails the run. Attaching a no-op handler is how script marks a
// promise handled; anyone awaiting `finished` still receives the AbortError.
const cancelAnimation = Animation.prototype.cancel
Animation.prototype.cancel = function cancel(this: Animation): void {
  this.finished.catch(() => undefined)
  cancelAnimation.call(this)
}
