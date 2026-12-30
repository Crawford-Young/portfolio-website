import { Children, isValidElement, type ComponentProps } from 'react'
import type { MDXComponents } from 'mdx/types'

/** Links to other sites open in a new tab, as they do everywhere else on this site. */
function ProseLink({ href, ...props }: ComponentProps<'a'>): React.JSX.Element {
  const outside = /^https?:/.test(href ?? '')
  return <a href={href} {...props} {...(outside && { target: '_blank', rel: 'noreferrer' })} />
}

/** A link that is a whole paragraph is pressed on its own, so it gets a taller target. */
function ProseParagraph({ children, ...props }: ComponentProps<'p'>): React.JSX.Element {
  const [first, ...rest] = Children.toArray(children)
  const alone = rest.length === 0 && isValidElement(first) && first.type === ProseLink
  return (
    <p
      {...props}
      {...(alone && { className: '[&>a]:relative [&>a]:py-0.5 [&>a]:pointer-coarse:py-3' })}
    >
      {children}
    </p>
  )
}

const components: MDXComponents = { a: ProseLink, p: ProseParagraph }

export function useMDXComponents(): MDXComponents {
  return components
}
