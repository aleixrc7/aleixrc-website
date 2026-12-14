"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/shared/lib/i18n/I18nProvider";
import type { DictionaryKey, Locale } from "@/shared/lib/i18n/dictionaries";
import { FlagES, FlagUK } from "./Flags";

interface LocaleOption {
  code: Locale;
  labelKey: DictionaryKey;
  flag: ReactNode;
}

const options: LocaleOption[] = [
  { code: "en", labelKey: "language.english", flag: <FlagUK /> },
  { code: "es", labelKey: "language.spanish", flag: <FlagES /> },
];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const current = options.find((option) => option.code === locale) ?? options[0];

  const selectLocale = (code: Locale) => {
    setLocale(code);
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <div className="dropdown" ref={containerRef}>
      <button
        ref={toggleRef}
        type="button"
        className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
        aria-label={t("language.select")}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
      >
        {current.flag}
        <span className="text-uppercase small fw-semibold">{current.code}</span>
      </button>
      {open && (
        <ul id={menuId} className="dropdown-menu show mt-1 end-0">
          {options.map((option) => {
            const isCurrent = option.code === locale;
            return (
              <li key={option.code}>
                <button
                  type="button"
                  className={`dropdown-item d-flex align-items-center gap-2 ${isCurrent ? "active" : ""}`}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => selectLocale(option.code)}
                >
                  {option.flag}
                  <span>{t(option.labelKey)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
