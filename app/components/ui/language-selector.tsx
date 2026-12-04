'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Globe } from 'lucide-react'
import { useLanguage, type Locale } from '@/lib/i18n/LanguageContext'

export interface Language {
  code: Locale
  label: string
  flag: string
}

export const languages: Language[] = [
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
]

interface LanguageSelectorProps {
  className?: string
  align?: 'left' | 'right'
}

export const LanguageSelector = ({ className }: LanguageSelectorProps) => {
  const { locale, setLocale } = useLanguage()
  const nextLocale: Locale = locale === 'vi' ? 'en' : 'vi'
  const labelText = locale === 'vi' ? 'Chuyển sang Tiếng Anh' : 'Switch to Vietnamese'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={() => setLocale(nextLocale)}
      aria-label={labelText}
      title={labelText}
      className={cn(
        'inline-flex h-[30px] min-w-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#e2e8f0] bg-white/80 px-1.5 text-[11px] font-bold text-[#334155] transition-colors hover:bg-[#e2e8f0] sm:h-9 sm:min-w-[36px] sm:gap-[5px] sm:rounded-[10px] sm:px-2.5 sm:text-xs dark:border-[#1c2a3a] dark:bg-[#0f1a26]/85 dark:text-[#e2e8f0] dark:hover:bg-[#1c2a3a]',
        className
      )}
    >
      <Globe className="hidden h-[15px] w-[15px] sm:inline-block" />
      <span className="font-sans tracking-wide">{locale.toUpperCase()}</span>
    </motion.button>
  )
}
