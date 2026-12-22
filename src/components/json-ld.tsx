import { serializeJsonLd } from '@/lib/structured-data'

export function JsonLd({ data }: { readonly data: object }): React.JSX.Element {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
