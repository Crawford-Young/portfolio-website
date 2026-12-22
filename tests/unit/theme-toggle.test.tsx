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
  it('renders a 44px accessible button with aria-label', () => {
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Toggle color theme' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('min-h-11', 'min-w-11')
  })

  it('toggles from dark to light when clicked in dark mode', async () => {
    const user = userEvent.setup()
    mockResolvedTheme = 'dark'
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle color theme' }))
    expect(mockSetTheme).toHaveBeenCalledWith('light')
  })

  it('toggles from light to dark when clicked in light mode', async () => {
    const user = userEvent.setup()
    mockResolvedTheme = 'light'
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle color theme' }))
    expect(mockSetTheme).toHaveBeenCalledWith('dark')
  })

  it('renders an SSR placeholder button without theme mismatch', async () => {
    const { renderToString } = await import('react-dom/server')
    const html = renderToString(<ThemeToggle />)
    expect(html).toContain('aria-label="Toggle color theme"')
    expect(html).toContain('disabled')
  })
})
