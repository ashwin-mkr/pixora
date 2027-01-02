"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { Lang, translations } from "@/lib/i18n";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error";
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (typeof translations)["en"] | (typeof translations)["ta"];
  theme: "light" | "dark";
  toggleTheme: () => void;
  showToast: (message: string, type?: "success" | "error") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const savedLang = localStorage.getItem("resizeora-lang") as Lang | null;
    if (savedLang === "en" || savedLang === "ta") setLangState(savedLang);

    const savedTheme = localStorage.getItem("resizeora-theme") as "light" | "dark" | null;
    if (savedTheme === "dark" || (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("resizeora-lang", l);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("resizeora-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    const id = Date.now();
    // Keep only the latest toast (deduplicated) so notifications never stack over content
    setToasts([{ id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  return (
    <Theme theme={neutralTheme} mode={theme}>
      <AppContext.Provider
        value={{
          lang,
          setLang,
          t: translations[lang],
          theme,
          toggleTheme,
          showToast,
        }}
      >
        {children}

        {/* Custom Toast Notifications */}
        <div
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-lg border text-sm font-medium ${
                toast.type === "success"
                  ? "bg-emerald-600 text-white border-emerald-500"
                  : "bg-red-600 text-white border-red-500"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
                className="p-1 rounded-lg hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </AppContext.Provider>
    </Theme>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <Providers>");
  return ctx;
}
