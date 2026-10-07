import { ImageResponse } from 'next/og'

export const alt = 'Công Nhân Pháp Lý - Góc nhìn Pháp lý Chuyên sâu'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#080e15',
        border: '14px solid #0f2942',
        padding: '40px 60px',
        position: 'relative',
      }}
    >
      {/* Glow effect */}
      <div
        style={{
          position: 'absolute',
          width: '600px',
          height: '350px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(194, 155, 56, 0.15) 0%, rgba(15, 41, 66, 0.3) 50%, transparent 70%)',
          top: '80px',
        }}
      />

      {/* Biểu tượng Cán cân công lý mạ vàng */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 112,
          height: 112,
          borderRadius: 28,
          backgroundColor: '#0f1a26',
          border: '2px solid rgba(194, 155, 56, 0.6)',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.6)',
          marginBottom: 28,
        }}
      >
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#c29b38"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="M7 21h10" />
          <path d="M12 3v18" />
          <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
        </svg>
      </div>

      {/* Tiêu đề thương hiệu & Slogan */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 60,
            fontWeight: 900,
            letterSpacing: '-0.02em',
            color: '#ffffff',
            marginBottom: 16,
            textShadow: '0 4px 16px rgba(0, 0, 0, 0.8)',
          }}
        >
          CÔNG NHÂN PHÁP LÝ
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              height: 2,
              width: 70,
              background: 'linear-gradient(to right, transparent, #c29b38)',
            }}
          />
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: '#f4d48b',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Góc nhìn Pháp lý Chuyên sâu
          </div>
          <div
            style={{
              height: 2,
              width: 70,
              background: 'linear-gradient(to left, transparent, #c29b38)',
            }}
          />
        </div>

        <div
          style={{
            fontSize: 22,
            color: '#94a3b8',
            maxWidth: 820,
            lineHeight: 1.5,
            fontWeight: 400,
          }}
        >
          Nền tảng phân tích bản án, cập nhật văn bản và bình luận tình huống pháp luật thực tiễn
        </div>
      </div>

      {/* Thanh chân trang trang nhã */}
      <div
        style={{
          position: 'absolute',
          bottom: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 24px',
          borderRadius: 9999,
          backgroundColor: 'rgba(15, 41, 66, 0.7)',
          border: '1px solid rgba(194, 155, 56, 0.35)',
        }}
      >
        <div
          style={{
            fontSize: 16,
            color: '#f4d48b',
            fontWeight: 600,
            letterSpacing: '0.05em',
          }}
        >
          ⚖ CÔNG NHÂN PHÁP LÝ WORKSPACE
        </div>
      </div>
    </div>,
    {
      ...size,
    }
  )
}
