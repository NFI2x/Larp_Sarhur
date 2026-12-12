"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import en from "@/locales/en.json";
import th from "@/locales/th.json";

export type Locale = "th" | "en";
export type Messages = typeof en;

const dictionaries: Record<Locale, Messages> = { en, th };

type I18nState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
};

export const useI18n = create<I18nState>()(
  persist(
    (set) => ({
      locale: "th",
      t: dictionaries.th,
      setLocale: (locale) => set({ locale, t: dictionaries[locale] }),
    }),
    {
      name: "tiwder-locale",
      partialize: (s) => ({ locale: s.locale }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.t = dictionaries[state.locale];
        }
      },
    },
  ),
);

export function formatMoney(locale: Locale, amount: number) {
  return new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-US", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}
