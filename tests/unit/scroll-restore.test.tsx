import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScrollRestore } from '@/components/layout/scroll-restore'

const VIEWPORT = 800

let entryKey: string | undefined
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

function goBackTo(key: string): void {
  entryKey = key
  window.dispatchEvent(new PopStateEvent('popstate'))
}

beforeEach(() => {
  entryKey = undefined
  pageHeight = 5000
  now = 0
  frames = new Map()
  let nextId = 0
  scrollTo.mockClear()
  vi.stubGlobal('navigation', {
    get currentEntry() {
      return entryKey ? { key: entryKey } : null
    },
  })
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
    window.dispatchEvent(new PopStateEvent('popstate'))
    expect(frames.size).toBe(0)
  })
})
