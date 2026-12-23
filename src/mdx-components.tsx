import type { ComponentProps } from 'react'
import type { MDXComponents } from 'mdx/types'

/** Links to other sites open in a new tab, as they do everywhere else on this site. */
function ProseLink({ href, ...props }: ComponentProps<'a'>): React.JSX.Element {
  const outside = /^https?:/.test(href ?? '')
  return <a href={href} {...props} {...(outside && { target: '_blank', rel: 'noreferrer' })} />
}

const components: MDXComponents = { a: ProseLink }

export function useMDXComponents(): MDXComponents {
  return components
}
