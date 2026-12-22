import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

const ICON_SIZE = 180

export const size = { width: ICON_SIZE, height: ICON_SIZE }
export const contentType = 'image/png'

// The same photo as favicon.ico, at the size iOS uses for a home-screen icon.
export default async function AppleIcon(): Promise<ImageResponse> {
  const photo = await readFile(join(process.cwd(), 'public/profilePic.jpg'), 'base64')
  return new ImageResponse(
    // A plain <img>: next/image needs a page to run in.
    <img src={`data:image/jpeg;base64,${photo}`} alt="" width={ICON_SIZE} height={ICON_SIZE} />,
    size
  )
}
