'use client'

import React, { createContext, useContext, useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { vi, type Dictionary } from './dictionaries/vi'
import { en } from './dictionaries/en'

export type Locale = 'vi' | 'en'

interface LanguageContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  dict: Dictionary
  t: (path: string, params?: Record<string, string | number>) => string
  isPending: boolean
}

const dictionaries: Record<Locale, Dictionary> = {
  vi,
  en,
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({
  children,
  initialLocale = 'vi',
}: {
  children: React.ReactNode
  initialLocale?: Locale
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => {
    // Đọc cookie khi component mount ở client
    const match = document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]*)/)
    if (match && (match[1] === 'vi' || match[1] === 'en')) {
      setLocaleState(match[1] as Locale)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en-US' : 'vi-VN'
  }, [locale])

  const setLocale = (newLocale: Locale) => {
    if (newLocale === locale) return
    setLocaleState(newLocale)
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`

    startTransition(() => {
      router.refresh()
    })
  }

  const dict = dictionaries[locale] || vi

  // Helper hàm dịch chuỗi dạng 'nav.home' hoặc 'pagination.pageOf'
  const t = (path: string, params?: Record<string, string | number>): string => {
    const keys = path.split('.')
    let current: unknown = dict
    for (const key of keys) {
      if (current && typeof current === 'object' && key in (current as Record<string, unknown>)) {
        current = (current as Record<string, unknown>)[key]
      } else {
        return path
      }
    }

    if (typeof current !== 'string') {
      return path
    }

    if (params) {
      let result = current
      Object.entries(params).forEach(([k, v]) => {
        result = result.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
      })
      return result
    }

    return current
  }

  return (
    <LanguageContext.Provider value={{ locale, setLocale, dict, t, isPending }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
