"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Download, RotateCcw, Share2, Upload, X } from "lucide-react";
import type QRCodeStylingType from "qr-code-styling";
import { useApp } from "@/components/Providers";
import { convertHeicIfNeeded, isHeicFile } from "@/lib/heic";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type TabType = "url" | "text" | "whatsapp" | "wifi";
type DotStyle = "square" | "rounded" | "dots";
type EyeStyle = "square" | "extra-rounded" | "dot";

interface ThemePreset {
  id: string;
  label: string;
  fg: string;
  bg: string;
  gradient?: [string, string];
  swatch: string;
}

const THEMES: ThemePreset[] = [
  { id: "classic", label: "Classic Black", fg: "#0f172a", bg: "#ffffff", swatch: "bg-slate-900" },
  {
    id: "resizeora",
    label: "Resizeora Gradient",
    fg: "#4f46e5",
    bg: "#ffffff",
    gradient: ["#4f46e5", "#10b981"],
    swatch: "bg-gradient-to-r from-indigo-600 to-emerald-500",
  },
  { id: "royal", label: "Royal Blue", fg: "#1d4ed8", bg: "#ffffff", swatch: "bg-blue-700" },
  { id: "sunset", label: "Sunset Orange", fg: "#ea580c", bg: "#ffffff", swatch: "bg-orange-600" },
  { id: "rose", label: "Rose Pink", fg: "#e11d48", bg: "#ffffff", swatch: "bg-rose-600" },
];

export function QrGeneratorTool() {
  const { t, lang, showToast } = useApp();
  const [tab, setTab] = useState<TabType>("url");

  // Input values
  const [urlValue, setUrlValue] = useState("https://resizeora-in.vercel.app");
  const [textValue, setTextValue] = useState("Hello from Resizeora!");
  const [waPhone, setWaPhone] = useState("91");
  const [waMsg, setWaMsg] = useState("Hi!");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");

  // Style values
  const [activeTheme, setActiveTheme] = useState<string>("resizeora");
  const [fgColor, setFgColor] = useState("#4f46e5");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [useGradient, setUseGradient] = useState(true);
  const [gradEnd, setGradEnd] = useState("#10b981");
  const [dotStyle, setDotStyle] = useState<DotStyle>("rounded");
  const [eyeStyle, setEyeStyle] = useState<EyeStyle>("extra-rounded");
  const [logoUrl, setLogoUrl] = useState<string>("");

  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStylingType | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const qrData = useMemo(() => {
    if (tab === "url") return urlValue.trim() || "https://resizeora-in.vercel.app";
    if (tab === "text") return textValue.trim() || "Resizeora";
    if (tab === "whatsapp") {
      const phone = waPhone.replace(/\D/g, "");
      const msg = encodeURIComponent(waMsg.trim());
      return phone ? `https://wa.me/${phone}${msg ? `?text=${msg}` : ""}` : "https://wa.me/";
    }
    const enc = wifiEnc;
    const ssid = wifiSsid.replace(/([\\;,:"])/g, "\\$1");
    const pass = wifiPass.replace(/([\\;,:"])/g, "\\$1");
    return `WIFI:T:${enc};S:${ssid || "MyWiFi"};P:${enc === "nopass" ? "" : pass};;`;
  }, [tab, urlValue, textValue, waPhone, waMsg, wifiSsid, wifiPass, wifiEnc]);

  // Lazy-load qr-code-styling only on the client
  useEffect(() => {
    let mounted = true;
    const renderQr = async () => {
      const { default: QRCodeStyling } = await import("qr-code-styling");
      if (!mounted || !containerRef.current) return;

      const dotsOptions = useGradient
        ? {
            type: dotStyle,
            gradient: {
              type: "linear" as const,
              rotation: 45,
              colorStops: [
                { offset: 0, color: fgColor },
                { offset: 1, color: gradEnd },
              ],
            },
          }
        : {
            type: dotStyle,
            color: fgColor,
          };

      const options = {
        width: 280,
        height: 280,
        data: qrData,
        image: logoUrl || undefined,
        dotsOptions,
        cornersSquareOptions: {
          type: eyeStyle,
          color: fgColor,
        },
        cornersDotOptions: {
          type: eyeStyle === "dot" ? ("dot" as const) : ("square" as const),
          color: useGradient ? gradEnd : fgColor,
        },
        backgroundOptions: {
          color: bgColor,
        },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: 6,
          imageSize: 0.35,
        },
      };

      if (!qrRef.current) {
        qrRef.current = new QRCodeStyling(options);
        containerRef.current.innerHTML = "";
        qrRef.current.append(containerRef.current);
      } else {
        qrRef.current.update(options);
      }
    };

    void renderQr();
    return () => {
      mounted = false;
    };
  }, [qrData, fgColor, bgColor, useGradient, gradEnd, dotStyle, eyeStyle, logoUrl]);

  const applyTheme = (theme: ThemePreset) => {
    setActiveTheme(theme.id);
    setFgColor(theme.fg);
    setBgColor(theme.bg);
    if (theme.gradient) {
      setUseGradient(true);
      setGradEnd(theme.gradient[1]);
    } else {
      setUseGradient(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    try {
      const f = isHeicFile(raw) ? await convertHeicIfNeeded(raw) : raw;
      if (logoUrl) URL.revokeObjectURL(logoUrl);
      setLogoUrl(URL.createObjectURL(f));
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not read this logo file.",
        "error"
      );
    }
  };

  const handleDownload = async (ext: "png" | "svg", size = 1024) => {
    if (!qrRef.current) return;
    const { default: QRCodeStyling } = await import("qr-code-styling");
    const exportQr = new QRCodeStyling({
      width: size,
      height: size,
      data: qrData,
      image: logoUrl || undefined,
      dotsOptions: useGradient
        ? {
            type: dotStyle,
            gradient: {
              type: "linear",
              rotation: 45,
              colorStops: [
                { offset: 0, color: fgColor },
                { offset: 1, color: gradEnd },
              ],
            },
          }
        : { type: dotStyle, color: fgColor },
      cornersSquareOptions: { type: eyeStyle, color: fgColor },
      cornersDotOptions: {
        type: eyeStyle === "dot" ? "dot" : "square",
        color: useGradient ? gradEnd : fgColor,
      },
      backgroundOptions: { color: bgColor },
      imageOptions: { crossOrigin: "anonymous", margin: 16, imageSize: 0.35 },
    });
    await exportQr.download({ name: `resizeora-qr-${size}`, extension: ext });
    showToast(t.tools.qrGenerator.toastSuccess);
  };

  const handleWhatsappShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://resizeora.in/qr-generator";
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${t.common.whatsappShareText}${url}`)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleReset = () => {
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    setTab("url");
    setUrlValue("https://resizeora.in");
    setTextValue("Hello from Resizeora!");
    setWaPhone("91");
    setWaMsg("Hi!");
    setWifiSsid("");
    setWifiPass("");
    setWifiEnc("WPA");
    setLogoUrl("");
    setDotStyle("rounded");
    setEyeStyle("extra-rounded");
    applyTheme(THEMES[1]);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.qrGenerator.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.qrGenerator.shortDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-7 order-2 lg:order-1 space-y-5">
          {/* Input Type Tabs */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ["url", t.tools.qrGenerator.tabUrl],
                  ["text", t.tools.qrGenerator.tabText],
                  ["whatsapp", t.tools.qrGenerator.tabWhatsapp],
                  ["wifi", t.tools.qrGenerator.tabWifi],
                ] as [TabType, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-all duration-200 active:scale-[0.98] ${
                    tab === id
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "url" && (
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t.tools.qrGenerator.urlLabel}
                </label>
                <input
                  type="url"
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}

            {tab === "text" && (
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t.tools.qrGenerator.textLabel}
                </label>
                <textarea
                  rows={3}
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}

            {tab === "whatsapp" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t.tools.qrGenerator.waPhoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder="919876543210"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t.tools.qrGenerator.waMsgLabel}
                  </label>
                  <input
                    type="text"
                    value={waMsg}
                    onChange={(e) => setWaMsg(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
            )}

            {tab === "wifi" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5">
                    {t.tools.qrGenerator.wifiSsidLabel}
                  </label>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="Home WiFi"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t.tools.qrGenerator.wifiPassLabel}
                  </label>
                  <input
                    type="text"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t.tools.qrGenerator.wifiEncLabel}
                  </label>
                  <select
                    value={wifiEnc}
                    onChange={(e) => setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (Open)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Style Controls */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div>
              <p className="text-sm font-semibold mb-2">{t.tools.qrGenerator.themesLabel}</p>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => applyTheme(theme)}
                    className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-all duration-200 active:scale-95 ${
                      activeTheme === theme.id
                        ? "border-indigo-600 ring-2 ring-indigo-500/30"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full ${theme.swatch}`} />
                    <span>{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold cursor-pointer">
                <span>{t.tools.qrGenerator.fgLabel}</span>
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => {
                    setFgColor(e.target.value);
                    setUseGradient(false);
                    setActiveTheme("custom");
                  }}
                  className="w-7 h-7 rounded cursor-pointer border-0"
                />
              </label>
              <label className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold cursor-pointer">
                <span>{t.tools.qrGenerator.bgLabel}</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    setActiveTheme("custom");
                  }}
                  className="w-7 h-7 rounded cursor-pointer border-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold mb-2">{t.tools.qrGenerator.dotStyleLabel}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["square", "rounded", "dots"] as DotStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setDotStyle(style)}
                      className={`min-h-[40px] rounded-lg border text-xs font-semibold capitalize transition-all active:scale-95 ${
                        dotStyle === style
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                          : "border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">{t.tools.qrGenerator.eyeStyleLabel}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["square", "extra-rounded", "dot"] as EyeStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setEyeStyle(style)}
                      className={`min-h-[40px] px-1 rounded-lg border text-xs font-semibold capitalize transition-all active:scale-95 ${
                        eyeStyle === style
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                          : "border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {style === "extra-rounded" ? "Round" : style}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2">{t.tools.qrGenerator.logoLabel}</p>
              <div className="flex items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,.heic,.heif,image/heic,image/heif"
                  onChange={(e) => void handleLogoUpload(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all"
                >
                  <Upload className="w-4 h-4" />
                  <span>{t.tools.qrGenerator.uploadLogo}</span>
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(logoUrl);
                      setLogoUrl("");
                    }}
                    className="min-h-[44px] px-3 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm font-semibold inline-flex items-center gap-1"
                  >
                    <X className="w-4 h-4" />
                    <span>{t.tools.qrGenerator.clearLogo}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview & Actions (shown FIRST on mobile) */}
        <div className="lg:col-span-5 order-1 lg:order-2">
          <div className="lg:sticky lg:top-24 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center gap-5">
            <div
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner"
              style={{ backgroundColor: bgColor }}
            >
              <div ref={containerRef} className="w-[280px] h-[280px] flex items-center justify-center" />
            </div>

            <div className="w-full space-y-2.5">
              <button
                type="button"
                onClick={() => void handleDownload("png", 1024)}
                className="w-full min-h-[48px] px-5 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-5 h-5" />
                <span>{t.tools.qrGenerator.downloadPng}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownload("png", 512)}
                className="w-full min-h-[44px] px-5 rounded-xl font-semibold text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG (512px — WhatsApp)</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownload("svg", 1024)}
                className="w-full min-h-[48px] px-5 rounded-xl font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span>{t.tools.qrGenerator.downloadSvg}</span>
              </button>
              <p className="text-[11px] text-slate-500 text-center">
                {lang === "ta"
                  ? "Gradient = இரண்டு நிற கலவை. Vector (SVG) = பெரிய பேனர்களில் அச்சிடும்போது மங்காது."
                  : "Gradient blends two colors smoothly. Vector (SVG) stays sharp when printed at any size."}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleWhatsappShare}
                  className="min-h-[44px] px-3 rounded-xl font-semibold text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.common.shareWhatsapp}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-3 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "Can I add my own shop or brand logo in the center?",
            a: "Yes! Click 'Upload Logo' and Resizeora places it cleanly inside the center of your QR code while keeping it easy to scan.",
          },
          {
            q: "Should I download PNG or SVG?",
            a: "Use PNG (1024×1024 px) for WhatsApp, Instagram, and quick sharing. Use SVG for printing banners, posters, or business cards at any size without losing sharpness.",
          },
        ]}
      />
    </div>
  );
}
