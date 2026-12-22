import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { SHARE_IMAGE, SHARE_TAGLINE, SITE_NAME } from '@/lib/page-metadata'
import { SITE_URL } from '@/lib/site-routes'

export const alt = SHARE_IMAGE.alt
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height }
export const contentType = SHARE_IMAGE.type

// The dark theme's --background, --foreground, --muted-foreground and --accent. Literals
// because ImageResponse renders outside the page and can't read CSS variables.
const BACKGROUND = '#09090b'
const FOREGROUND = '#fafafa'
const MUTED = '#a1a1aa'
const ACCENT = '#10b981'

const FONT_DIR = join(process.cwd(), 'node_modules/geist/dist/fonts/geist-sans')

export default async function OpenGraphImage(): Promise<ImageResponse> {
  const [regular, bold] = await Promise.all([
    readFile(join(FONT_DIR, 'Geist-Regular.ttf')),
    readFile(join(FONT_DIR, 'Geist-Bold.ttf')),
  ])

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '80px',
        backgroundColor: BACKGROUND,
        backgroundImage: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(9, 9, 11, 0) 55%)',
        color: FOREGROUND,
        fontFamily: 'Geist',
      }}
    >
      <div style={{ width: '96px', height: '10px', borderRadius: '5px', background: ACCENT }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '124px', fontWeight: 700, letterSpacing: '-0.04em' }}>
          {SITE_NAME}
        </div>
        <div style={{ marginTop: '12px', fontSize: '48px', color: MUTED }}>{SHARE_TAGLINE}</div>
      </div>
      <div style={{ fontSize: '34px', color: ACCENT }}>{new URL(SITE_URL).host}</div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Geist', data: regular, weight: 400 },
        { name: 'Geist', data: bold, weight: 700 },
      ],
    }
  )
}
