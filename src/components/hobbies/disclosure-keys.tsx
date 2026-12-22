'use client'

/** Moves focus between the native disclosures inside it with the arrow keys, Home and End. */
export function DisclosureKeys({
  children,
}: {
  readonly children: React.ReactNode
}): React.JSX.Element {
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const summaries = [...event.currentTarget.querySelectorAll('summary')]
    const current = summaries.findIndex((summary) => summary === event.target)
    if (current === -1) return

    const last = summaries.length - 1
    const targets: Record<string, number> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    summaries[target].focus()
  }

  return <div onKeyDown={handleKeyDown}>{children}</div>
}
