import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ContactPage from '@/app/contact/page'
import { hobbies } from '@/data/hobbies'
import {
  aboutStructuredData,
  homeStructuredData,
  pieceStructuredData,
  serializeJsonLd,
} from '@/lib/structured-data'

const graph = homeStructuredData['@graph']

describe('homeStructuredData', () => {
  it('describes the site and the person behind it', () => {
    expect(homeStructuredData['@context']).toBe('https://schema.org')
    expect(graph.map((node) => node['@type'])).toEqual(['WebSite', 'Person'])
    for (const node of graph) {
      expect(node.name).toBe('Crawford Young')
      expect(node.url).toBe('https://crawfordyoung.dev')
    }
  })

  it('ties the site to the person by id', () => {
    const [site, person] = graph
    expect(site.publisher).toEqual({ '@id': person['@id'] })
  })

  it('lists only profiles the site already links to', () => {
    render(<ContactPage />)
    const shown = [
      ...screen.getAllByRole('link').map((link) => link.getAttribute('href')),
      ...hobbies.flatMap((hobby) => hobby.details.map((detail) => detail.href)),
    ]
    const [, person] = graph
    expect(person.sameAs).toHaveLength(4)
    for (const profile of person.sameAs) expect(shown).toContain(profile)
  })
})

describe('pieceStructuredData', () => {
  const data = pieceStructuredData({
    type: 'Article',
    title: 'Flatline',
    description: 'A shooter',
    path: '/projects/flatline',
    hub: { title: 'Projects', path: '/projects' },
  })
  const url = 'https://crawfordyoung.dev/projects/flatline'

  it('describes the piece, its author and its image with absolute urls', () => {
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: 'Flatline',
          description: 'A shooter',
          url,
          image: 'https://crawfordyoung.dev/opengraph-image',
          author: { '@type': 'Person', name: 'Crawford Young', url: 'https://crawfordyoung.dev' },
        },
        { '@type': 'BreadcrumbList' },
      ],
    })
  })

  it('places the piece under its hub', () => {
    expect(data).toHaveProperty(
      ['@graph', 1, 'itemListElement'],
      [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Crawford Young',
          item: 'https://crawfordyoung.dev',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Projects',
          item: 'https://crawfordyoung.dev/projects',
        },
        { '@type': 'ListItem', position: 3, name: 'Flatline', item: url },
      ]
    )
  })
})

describe('aboutStructuredData', () => {
  it('is a profile page about the same person the home page names', () => {
    expect(aboutStructuredData['@type']).toBe('ProfilePage')
    expect(aboutStructuredData.url).toBe('https://crawfordyoung.dev/about')
    expect(aboutStructuredData.mainEntity).toBe(graph[1])
  })
})

describe('serializeJsonLd', () => {
  it('escapes < so a value can never close the script tag', () => {
    const value = { name: '</script><script>alert(1)</script>' }
    const json = serializeJsonLd(value)
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual(value)
  })
})
