import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0b0a14',
        color: '#f2effa',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 96, fontWeight: 700 }}>
        Sc
        <span
          style={{
            backgroundImage: 'linear-gradient(120deg, #9b7bf0, #e97fc0)',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          AI
        </span>
        le
      </div>
      <div style={{ display: 'flex', marginTop: 20, fontSize: 28, color: '#a79fc2' }}>
        Scale what you already built
      </div>
    </div>,
    size,
  );
}
