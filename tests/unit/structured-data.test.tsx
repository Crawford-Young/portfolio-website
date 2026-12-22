import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ContactPage from '@/app/contact/page'
import { hobbies } from '@/data/hobbies'
import { homeStructuredData, serializeJsonLd } from '@/lib/structured-data'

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

describe('serializeJsonLd', () => {
  it('escapes < so a value can never close the script tag', () => {
    const value = { name: '</script><script>alert(1)</script>' }
    const json = serializeJsonLd(value)
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual(value)
  })
})
