'use client'

/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
import type { LinkProps } from 'next/link'
import { AnchorHTMLAttributes } from 'react'
import { useRouter } from 'next/navigation'

const prefetchedRoutes = new Set<string>()

function normalizeInternalHref(href: string): string {
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href

  const queryIndex = withoutHash.indexOf('?')
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash

  if (pathname === '/' || pathname.endsWith('/') || /\.[a-z0-9]{1,8}$/i.test(pathname)) {
    return `${pathname}${query}${hash}`
  }

  return `${pathname}/${query}${hash}`
}

const CustomLink = ({
  href,
  prefetch,
  onClick,
  onMouseEnter,
  onTouchStart,
  ...rest
}: LinkProps & AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const router = useRouter()
  const isInternalLink = typeof href === 'string' && href.startsWith('/')
  const isAnchorLink = typeof href === 'string' && href.startsWith('#')

  if (isInternalLink) {
    const normalizedHref = normalizeInternalHref(href)

    const handleWarmPrefetch = () => {
      if (prefetch === false || prefetchedRoutes.has(normalizedHref)) return
      prefetchedRoutes.add(normalizedHref)
      router.prefetch(normalizedHref)
    }

    return (
      <Link
        className="break-words"
        href={normalizedHref}
        prefetch={prefetch ?? true}
        onClick={onClick}
        onMouseEnter={(e) => {
          handleWarmPrefetch()
          onMouseEnter?.(e)
        }}
        onTouchStart={(e) => {
          handleWarmPrefetch()
          onTouchStart?.(e)
        }}
        {...rest}
      />
    )
  }

  if (isAnchorLink) {
    return (
      <a
        className="break-words"
        href={href}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onTouchStart={onTouchStart}
        {...rest}
      />
    )
  }

  return (
    <a
      className="break-words"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onTouchStart={onTouchStart}
      {...rest}
    />
  )
}

export default CustomLink
