import { describe, it, expect } from 'vitest'

// Long enough that the animation is still running when cancel() is called.
const RUNNING_MS = 1000

function nextMacrotask(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

// Web Animations 1, "cancel an animation": the current finished promise is rejected with an
// AbortError AND its [[PromiseIsHandled]] slot is set, so a cancel never surfaces as an unhandled
// rejection in a browser. The DOM the unit tests run on must behave the same way.
describe('test environment: Animation.cancel()', () => {
  it('still rejects finished with an AbortError for callers that await it', async () => {
    const animation = document.body.animate({ opacity: [0, 1] }, RUNNING_MS)
    const finished = animation.finished
    animation.cancel()
    await expect(finished).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('does not report the rejected finished promise as unhandled', async () => {
    const unhandled: Promise<unknown>[] = []
    const onUnhandled = (_reason: unknown, promise: Promise<unknown>): void => {
      unhandled.push(promise)
    }
    process.on('unhandledRejection', onUnhandled)
    try {
      const animation = document.body.animate({ opacity: [0, 1] }, RUNNING_MS)
      const finished = animation.finished
      animation.cancel()
      await nextMacrotask()
      expect(unhandled).not.toContain(finished)
    } finally {
      process.off('unhandledRejection', onUnhandled)
    }
  })
})
