import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeToggle } from '@/components/layout/theme-toggle'

const mockSetTheme = vi.fn()
let mockResolvedTheme = 'dark'

vi.mock('next-themes', () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
    setTheme: mockSetTheme,
  }),
}))

beforeEach(() => {
  vi.clearAllMocks()
  mockResolvedTheme = 'dark'
})

describe('ThemeToggle', () => {
  it('does not fade its colours under reduced motion', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Toggle theme' })).toHaveClass(
      'motion-reduce:transition-none'
    )
  })

  it('renders a 44px accessible button with aria-label', () => {
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Toggle theme' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('min-h-11', 'min-w-11')
  })

  it('toggles from dark to light when clicked in dark mode', async () => {
    const user = userEvent.setup()
    mockResolvedTheme = 'dark'
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle theme' }))
    expect(mockSetTheme).toHaveBeenCalledWith('light')
  })

  it('toggles from light to dark when clicked in light mode', async () => {
    const user = userEvent.setup()
    mockResolvedTheme = 'light'
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle theme' }))
    expect(mockSetTheme).toHaveBeenCalledWith('dark')
  })

  it('server-renders the same button without guessing a theme', async () => {
    const { renderToString } = await import('react-dom/server')
    const html = renderToString(<ThemeToggle />)
    expect(html).toContain('aria-label="Toggle theme"')
    expect(html).not.toContain('<svg')
  })
})
