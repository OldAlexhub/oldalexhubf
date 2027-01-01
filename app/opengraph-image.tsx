import { ImageResponse } from 'next/og'
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: 90,
        width: '100%',
        height: '100%',
        background: '#07111f',
        color: 'white',
        fontSize: 84,
      }}
    >
      <span style={{ fontSize: 36, marginBottom: 80 }}>Old Alex Hub</span>
      <span>Stop Renting Your Solutions.</span>
      <span style={{ color: '#7ebaff' }}>Start Owning Them.</span>
    </div>,
    { width: 1200, height: 630 },
  )
}
