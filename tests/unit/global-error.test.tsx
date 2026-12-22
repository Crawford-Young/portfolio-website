import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/globals.css', () => ({}))
vi.mock('geist/font/sans', () => ({ GeistSans: { variable: 'font-sans-var' } }))
vi.mock('geist/font/mono', () => ({ GeistMono: { variable: 'font-mono-var' } }))
import GlobalError from '@/app/global-error'

function makeError(): Error & { digest?: string } {
  return Object.assign(new Error('boom'), { digest: 'abc123' })
}

describe('GlobalError', () => {
  it('renders fallback with home link', () => {
    const error = makeError()
    render(<GlobalError error={error} reset={() => {}} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/')
  })

  it('invokes reset on retry click', () => {
    const reset = vi.fn()
    render(<GlobalError error={makeError()} reset={reset} />)
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(reset).toHaveBeenCalledOnce()
  })

  it('uses Geist font variables and theme tokens without hardcoded dark class', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server')
    const html = renderToStaticMarkup(<GlobalError error={makeError()} reset={() => {}} />)
    expect(html).toContain('font-sans-var font-mono-var')
    expect(html).not.toContain('class="dark"')
    expect(html).toContain('bg-background text-foreground')
  })
})
