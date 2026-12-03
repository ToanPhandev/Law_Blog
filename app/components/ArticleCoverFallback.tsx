import { useId } from 'react'

interface ArticleCoverFallbackProps {
  variant?: 'featured' | 'thumb'
}

/**
 * Ảnh minh họa SVG tông Deep Judicial Navy & Imperial Gold khi bài viết chưa có coverImage.
 */
export default function ArticleCoverFallback({ variant = 'thumb' }: ArticleCoverFallbackProps) {
  const gradId = useId()

  if (variant === 'featured') {
    return (
      <svg
        viewBox="0 0 800 450"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0b1e30" />
            <stop offset="55%" stopColor="#163a5c" />
            <stop offset="100%" stopColor="#0f2942" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill={`url(#${gradId})`} />
        <g fill="#ffffff" fillOpacity="0.06">
          <rect x="90" y="60" width="44" height="330" />
          <rect x="180" y="60" width="44" height="330" />
          <rect x="576" y="60" width="44" height="330" />
          <rect x="666" y="60" width="44" height="330" />
        </g>
        <rect x="60" y="380" width="680" height="14" fill="#c29b38" fillOpacity="0.35" />
        <rect x="60" y="54" width="680" height="10" fill="#c29b38" fillOpacity="0.35" />
        <g
          transform="translate(400 225)"
          stroke="#f4d48b"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="0" y1="-85" x2="0" y2="85" />
          <line x1="-52" y1="85" x2="52" y2="85" />
          <path d="M-84,-55 L-56,-55 C-36,-55 -18,-66 0,-75 C18,-66 36,-55 56,-55 L84,-55" />
          <path d="M-84,-55 L-112,18 L-56,18 Z" fill="#c29b38" fillOpacity="0.22" />
          <path d="M84,-55 L56,18 L112,18 Z" fill="#c29b38" fillOpacity="0.22" />
        </g>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 640 360"
      xmlns="http://www.w3.org/2000/svg"
      className="block h-full w-full"
      aria-hidden="true"
    >
      <rect width="640" height="360" fill="#112b45" />
      <rect x="0" y="0" width="640" height="360" fill="#c29b38" fillOpacity="0.06" />
      <g stroke="#e2e8f0" strokeOpacity="0.22" strokeWidth="2" fill="none">
        <rect x="80" y="65" width="480" height="230" rx="8" />
        <line x1="120" y1="125" x2="520" y2="125" />
        <line x1="120" y1="165" x2="460" y2="165" />
        <line x1="120" y1="205" x2="390" y2="205" />
      </g>
      <circle
        cx="485"
        cy="240"
        r="34"
        fill="#c29b38"
        fillOpacity="0.25"
        stroke="#f4d48b"
        strokeWidth="2.5"
      />
    </svg>
  )
}
