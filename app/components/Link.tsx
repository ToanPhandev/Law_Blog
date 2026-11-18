'use client'

/* eslint-disable jsx-a11y/anchor-has-content */
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import type { LinkProps } from 'next/link'
import { AnchorHTMLAttributes } from 'react'
import { useRouter, usePathname } from 'next/navigation'

const CustomLink = ({
  href,
  prefetch,
  onClick,
  ...rest
}: LinkProps & AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const router = useRouter()
  const pathname = usePathname()
  const navigateTimerRef = useRef<NodeJS.Timeout | null>(null)

  const isInternalLink = typeof href === 'string' && href.startsWith('/')
  const isAnchorLink = typeof href === 'string' && href.startsWith('#')

  // Hủy hẹn giờ khi đã điều hướng trang thành công
  useEffect(() => {
    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current)
      navigateTimerRef.current = null
    }
  }, [pathname])

  // Điều hướng thông minh: Tải nhanh (< 180ms) thì chuyển trang tức thì bằng client-side router,
  // tải lâu (> 180ms do server/mạng) thì kích hoạt trạng thái loading mặc định của tab trình duyệt
  const handleSmartNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e)
    }

    // Nếu người dùng nhấn tổ hợp phím (Ctrl/Cmd/Shift/Alt) hoặc chuột giữa để mở tab mới -> giữ nguyên mặc định
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) {
      return
    }

    if (!isInternalLink) return

    const targetUrl = href as string
    const currentFullUrl = `${window.location.pathname}${window.location.search}`
    if (currentFullUrl === targetUrl) {
      e.preventDefault()
      return
    }

    e.preventDefault()

    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current)
    }

    // Ngưỡng 180ms: Nếu sau 180ms chưa chuyển xong, chuyển hướng qua trình duyệt để tab hiện spinner tải
    navigateTimerRef.current = setTimeout(() => {
      window.location.assign(targetUrl)
    }, 180)

    router.push(targetUrl)
  }

  if (isInternalLink) {
    return (
      <Link
        className="break-words"
        href={href}
        prefetch={prefetch ?? true}
        onClick={handleSmartNavigate}
        {...rest}
      />
    )
  }

  if (isAnchorLink) {
    return <a className="break-words" href={href} onClick={onClick} {...rest} />
  }

  return (
    <a
      className="break-words"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
      onClick={onClick}
      {...rest}
    />
  )
}

export default CustomLink
