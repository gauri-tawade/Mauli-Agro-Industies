import React from 'react';
import { Globe } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { Lang } from '../types.ts';

interface LanguageSwitcherProps {
  variant?: 'desktop' | 'compact' | 'drawer';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'desktop',
  className = '',
}) => {
  const { lang, setLang, business } = useApp();

  const langOptions: Array<{
    code: Lang;
    label: string;
    shortLabel: string;
    fullName: string;
  }> = [
    {
      code: 'mr',
      label: business.lang_label_mr || 'मराठी',
      shortLabel: 'मरा',
      fullName: 'मराठी (Marathi)',
    },
    {
      code: 'hi',
      label: business.lang_label_hi || 'हिंदी',
      shortLabel: 'हिं',
      fullName: 'हिंदी (Hindi)',
    },
    {
      code: 'en',
      label: business.lang_label_en || 'English',
      shortLabel: 'EN',
      fullName: 'English',
    },
  ];

  const groupAriaLabel =
    lang === 'mr'
      ? 'भाषा निवडा'
      : lang === 'hi'
      ? 'भाषा चुनें'
      : 'Language switcher';

  if (variant === 'drawer') {
    return (
      <div
        className={`flex items-center gap-1.5 rounded-lg border border-[#E6DEC8] bg-[#FDFBF7] p-1 w-fit ${className}`}
        role="group"
        aria-label={groupAriaLabel}
      >
        <Globe className="ml-1.5 h-3.5 w-3.5 text-[#2E7D32] shrink-0" aria-hidden="true" />
        {langOptions.map((opt) => {
          const active = lang === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              lang={opt.code}
              aria-pressed={active}
              aria-label={opt.fullName}
              onClick={() => setLang(opt.code)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAA221] ${
                active
                  ? 'bg-[#3E2723] text-white font-semibold'
                  : 'text-[#5D4037] hover:text-[#3E2723]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center rounded-lg border border-[#E6DEC8] bg-[#FDFBF7] p-0.5 ${className}`}
        role="group"
        aria-label={groupAriaLabel}
      >
        {langOptions.map((opt) => {
          const active = lang === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              lang={opt.code}
              aria-pressed={active}
              aria-label={opt.fullName}
              title={opt.fullName}
              onClick={() => setLang(opt.code)}
              className={`px-1.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAA221] ${
                active
                  ? 'bg-[#3E2723] text-white font-semibold'
                  : 'text-[#5D4037] hover:text-[#3E2723]'
              }`}
            >
              {opt.shortLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-[#E6DEC8] bg-[#FDFBF7] p-0.5 ${className}`}
      role="group"
      aria-label={groupAriaLabel}
    >
      <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-[#2E7D32] shrink-0 hidden xl:block" aria-hidden="true" />
      {langOptions.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            lang={opt.code}
            aria-pressed={active}
            aria-label={opt.fullName}
            title={opt.fullName}
            onClick={() => setLang(opt.code)}
            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAA221] ${
              active
                ? 'bg-[#3E2723] text-white font-semibold shadow-xs'
                : 'text-[#5D4037] hover:text-[#3E2723]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
