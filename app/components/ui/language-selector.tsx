'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ChevronDown, Check } from 'lucide-react'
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

export const LanguageSelector = ({ className, align = 'right' }: LanguageSelectorProps) => {
  const { locale, setLocale, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selected = languages.find((lang) => lang.code === locale) || languages[0]

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative inline-block text-left', className)} ref={dropdownRef}>
      {/* Nút kích hoạt cố định kích thước, không làm giật Header */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('nav.selectLanguage')}
        aria-expanded={open}
        className={cn(
          'flex items-center gap-1.5 rounded-full border border-gray-200/80 bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-800 shadow-xs backdrop-blur-md transition-all hover:border-[#c29b38]/50 hover:bg-white sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm dark:border-neutral-700/80 dark:bg-neutral-900/90 dark:text-neutral-200 dark:hover:border-[#c29b38]/50 dark:hover:bg-neutral-900'
        )}
      >
        <span className="text-sm sm:text-base">{selected.flag}</span>
        <span className="font-sans tracking-wide">{selected.label}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-3.5 w-3.5 text-gray-500 sm:h-4 sm:w-4" />
        </motion.div>
      </motion.button>

      {/* Dropdown Menu dạng Popover mượt mà, định vị tuyệt đối không ảnh hưởng layout Header */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="lang-dropdown-menu"
            initial={{ opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{
              type: 'spring',
              stiffness: 450,
              damping: 30,
            }}
            className={cn(
              'absolute top-full z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-gray-200/90 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl sm:w-52 dark:border-neutral-700/90 dark:bg-neutral-900/95 dark:shadow-black/50',
              align === 'right' ? 'right-0' : 'left-0'
            )}
          >
            <div className="mb-1 flex items-center justify-between border-b border-gray-100 px-3 py-1.5 text-[11px] font-bold tracking-wider text-gray-400 uppercase sm:text-xs dark:border-neutral-800 dark:text-neutral-500">
              <span>{t('nav.selectLanguage')}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-neutral-300"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-0.5">
              {languages.map((lang) => {
                const isSelected = selected.code === lang.code
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLocale(lang.code)
                      setOpen(false)
                    }}
                    className={cn(
                      'group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-all sm:text-sm',
                      isSelected
                        ? 'font-semibold text-[#c29b38] dark:text-[#f4d48b]'
                        : 'text-gray-700 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5'
                    )}
                  >
                    {/* Active highlight pill */}
                    {isSelected && (
                      <motion.div
                        layoutId="active-lang-pill"
                        className="absolute inset-0 -z-10 rounded-xl bg-[#c29b38]/10 dark:bg-[#c29b38]/20"
                        transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      />
                    )}

                    <span className="text-base">{lang.flag}</span>
                    <span className="flex-1 font-medium">{lang.label}</span>

                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      >
                        <Check className="h-4 w-4 text-[#c29b38] dark:text-[#f4d48b]" />
                      </motion.div>
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
