import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HobbyDetailList } from '@/components/hobbies/hobby-detail-list'
import type { HobbyDetail } from '@/types'

const details: HobbyDetail[] = [
  { id: 'a', icon: 'Trophy', label: 'Lacrosse', detail: 'Played all four years of high school.' },
  {
    id: 'b',
    icon: 'Users',
    label: 'Club Volleyball',
    detail: 'Played club volleyball at Auburn for a year.',
  },
  {
    id: 'c',
    icon: 'Sword',
    label: 'Challenge Me',
    href: 'https://www.chess.com/member/carsickyak',
  },
]

describe('HobbyDetailList', () => {
  it('renders one closed disclosure per expandable detail', () => {
    render(<HobbyDetailList group="sports" details={details} />)
    const items = screen.getAllByRole('group')
    expect(items).toHaveLength(2)
    for (const item of items) expect(item).not.toHaveAttribute('open')
    expect(within(items[0]).getByRole('heading', { level: 3, name: 'Lacrosse' })).toBeVisible()
    expect(
      within(items[1]).getByRole('heading', { level: 3, name: 'Club Volleyball' })
    ).toBeVisible()
  })

  it('hides detail text until its summary is clicked', async () => {
    render(<HobbyDetailList group="sports" details={details} />)
    expect(screen.getByText('Played all four years of high school.')).not.toBeVisible()
    await userEvent.click(screen.getByText('Lacrosse'))
    expect(screen.getByText('Played all four years of high school.')).toBeVisible()
  })

  // jsdom doesn't close the others in a named group; tests/e2e/hobbies.spec.ts drives that.
  it('puts every disclosure in the group it is given', () => {
    render(<HobbyDetailList group="sports" details={details} />)
    for (const item of screen.getAllByRole('group')) expect(item).toHaveAttribute('name', 'sports')
  })

  it('moves focus with the arrow keys, Home and End, wrapping at the ends', async () => {
    const three = [...details, { id: 'd', icon: 'Waves', label: 'Kayaking', detail: 'On lakes.' }]
    render(<HobbyDetailList group="sports" details={three} />)
    const [first, second, third] = ['Lacrosse', 'Club Volleyball', 'Kayaking'].map((label) =>
      screen.getByText(label).closest('summary')
    )
    first?.focus()
    for (const [key, target] of [
      ['ArrowDown', second],
      ['ArrowUp', first],
      ['ArrowUp', third],
      ['ArrowDown', first],
      ['End', third],
      ['Home', first],
      ['a', first],
    ] as const) {
      await userEvent.keyboard(`{${key}}`)
      expect(target).toHaveFocus()
    }
  })

  it('leaves key combinations and links alone', async () => {
    render(<HobbyDetailList group="sports" details={details} />)
    const first = screen.getByText('Lacrosse').closest('summary')
    first?.focus()
    for (const modifier of ['Alt', 'Control', 'Meta', 'Shift']) {
      await userEvent.keyboard(`{${modifier}>}{ArrowDown}{/${modifier}}`)
      expect(first).toHaveFocus()
    }
    const link = screen.getByRole('link', { name: /challenge me/i })
    link.focus()
    await userEvent.keyboard('{Home}')
    expect(link).toHaveFocus()
  })

  it('renders link details as external anchors, not triggers', () => {
    render(<HobbyDetailList group="sports" details={details} />)
    const link = screen.getByRole('link', { name: /challenge me/i })
    expect(link).toHaveAttribute('href', 'https://www.chess.com/member/carsickyak')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('renders no disclosures when all details are links', () => {
    render(<HobbyDetailList group="sports" details={[details[2]]} />)
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
  })
})
