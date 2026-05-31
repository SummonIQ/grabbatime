import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const alt = 'GrabbaTime — Free scheduling that just works';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0a0a12 0%, #0d0b1a 40%, #120c20 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            left: '-100px',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-80px',
            right: '-80px',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontSize: '64px',
              fontWeight: 700,
              background: 'linear-gradient(to right, #ec4899, #d946ef, #a855f7)',
              backgroundClip: 'text',
              color: 'transparent',
              letterSpacing: '-0.02em',
              marginBottom: '16px',
            }}
          >
            GrabbaTime
          </div>
          <div
            style={{
              fontSize: '28px',
              color: 'rgba(255,255,255,0.7)',
              fontWeight: 400,
              marginBottom: '40px',
            }}
          >
            Free scheduling that just works
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {['Unlimited bookings', 'Calendar sync', 'No credit card'].map((text) => (
              <div
                key={text}
                style={{
                  padding: '8px 20px',
                  borderRadius: '999px',
                  background: 'rgba(139,92,246,0.15)',
                  border: '1px solid rgba(139,92,246,0.3)',
                  color: 'rgba(196,167,255,0.9)',
                  fontSize: '16px',
                  fontWeight: 500,
                }}
              >
                {text}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            height: '3px',
            background: 'linear-gradient(to right, #8b5cf6, #d946ef, #ec4899)',
          }}
        />
      </div>
    ),
    { ...size }
  );
}
