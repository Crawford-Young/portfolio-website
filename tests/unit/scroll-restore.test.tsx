import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScrollRestore } from '@/components/layout/scroll-restore'

const VIEWPORT = 800

let entryKey: string | undefined
let navigation: EventTarget
let pageHeight: number
let now: number
let frames: Map<number, FrameRequestCallback>
const scrollTo = vi.fn()

function runFrame(): void {
  const due = [...frames.values()]
  frames.clear()
  due.forEach((callback) => callback(now))
}

function scrollAt(key: string, y: number): void {
  entryKey = key
  vi.stubGlobal('scrollY', y)
  window.dispatchEvent(new Event('scroll'))
}

function goTo(key: string, navigationType: NavigationType): void {
  entryKey = key
  navigation.dispatchEvent(
    Object.assign(new Event('currententrychange'), { navigationType, from: null })
  )
}

const goBackTo = (key: string): void => goTo(key, 'traverse')

beforeEach(() => {
  entryKey = undefined
  pageHeight = 5000
  now = 0
  frames = new Map()
  let nextId = 0
  scrollTo.mockClear()
  navigation = Object.defineProperty(new EventTarget(), 'currentEntry', {
    get: () => (entryKey ? { key: entryKey } : null),
  })
  vi.stubGlobal('navigation', navigation)
  vi.stubGlobal('innerHeight', VIEWPORT)
  vi.stubGlobal('scrollTo', scrollTo)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextId += 1
    frames.set(nextId, callback)
    return nextId
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  vi.spyOn(performance, 'now').mockImplementation(() => now)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => pageHeight)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('ScrollRestore', () => {
  it('waits for the taller page, then puts the reader back without animating', () => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    scrollAt('project', 0)

    pageHeight = 1734
    goBackTo('list')
    scrollAt('list', 934)
    runFrame()
    expect(scrollTo).not.toHaveBeenCalled()

    pageHeight = 5000
    runFrame()
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 3514, behavior: 'instant' })
    expect(frames.size).toBe(0)
  })

  it('keeps a position for each visit, not for each address', () => {
    render(<ScrollRestore />)
    scrollAt('first visit', 3000)
    scrollAt('second visit', 100)
    goBackTo('first visit')
    runFrame()
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 3000, behavior: 'instant' })
  })

  it('knows a scroll made before the page finished loading', () => {
    scrollAt('list', 3514)
    render(<ScrollRestore />)
    goBackTo('list')
    runFrame()
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 3514, behavior: 'instant' })
  })

  it('leaves a page alone that was never scrolled', () => {
    render(<ScrollRestore />)
    scrollAt('list', 3000)
    goBackTo('never scrolled')
    expect(frames.size).toBe(0)
  })

  it('stops waiting when the page never gets tall enough', () => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    pageHeight = 1734
    goBackTo('list')
    now = 2000
    runFrame()
    expect(frames.size).toBe(0)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it.each(['push', 'replace'] as const)('keeps a jump link jumping (%s)', (type) => {
    render(<ScrollRestore />)
    scrollAt('list', 0)
    goTo('list', type)
    expect(frames.size).toBe(0)
  })

  it('keeps waiting when Next replaces the entry it went back to, not when a link is followed', () => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    pageHeight = 1734
    goBackTo('list')
    goTo('list', 'replace')
    expect(frames.size).toBe(1)
    goTo('project', 'push')
    expect(frames.size).toBe(0)
  })

  it.each(['wheel', 'pointerdown', 'keydown'])('stops waiting on %s', (type) => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    pageHeight = 1734
    goBackTo('list')
    window.dispatchEvent(new Event(type))
    expect(frames.size).toBe(0)
  })

  it('does not take the cut-off position for the real one', () => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    pageHeight = 1734
    goBackTo('list')
    scrollAt('list', 934)
    goTo('project', 'traverse')
    pageHeight = 5000
    goBackTo('list')
    runFrame()
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 3514, behavior: 'instant' })
  })

  it.each(['finished', 'cancelled'])('goes on keeping positions after a %s wait', (end) => {
    render(<ScrollRestore />)
    scrollAt('list', 3514)
    if (end === 'cancelled') pageHeight = 1734
    goBackTo('list')
    if (end === 'finished') runFrame()
    else window.dispatchEvent(new Event('wheel'))
    scrollTo.mockClear()

    scrollAt('list', 500)
    goTo('project', 'push')
    goBackTo('list')
    runFrame()
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 500, behavior: 'instant' })
  })

  it('drops an earlier wait when the reader moves on, and when it unmounts', () => {
    const { unmount } = render(<ScrollRestore />)
    scrollAt('list', 3514)
    pageHeight = 1734
    goBackTo('list')
    goBackTo('never scrolled')
    expect(frames.size).toBe(0)

    goBackTo('list')
    unmount()
    expect(frames.size).toBe(0)
    goBackTo('list')
    expect(frames.size).toBe(0)
  })

  it('does nothing without the Navigation API', () => {
    Reflect.deleteProperty(window, 'navigation')
    render(<ScrollRestore />)
    window.dispatchEvent(new Event('scroll'))
    goBackTo('list')
    expect(frames.size).toBe(0)
  })
})
