"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Download, Play, Smartphone } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const qrPath = "/masoub-alqarya-download-qr";

export default function DownloadLanding({ appStoreUrl, googlePlayUrl }) {
  const { t } = useI18n();
  const copy = t.appDownload;

  useEffect(() => {
    // iPadOS can send the same user agent as a desktop Mac.
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) {
      window.location.replace(appStoreUrl);
    }
  }, [appStoreUrl]);

  const storeButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors";
  const downloadButton = "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-bold text-primary-dark hover:bg-secondary";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <div className="clay-panel grid items-center gap-8 rounded-3xl border border-border p-6 shadow-sm sm:p-10 md:grid-cols-[1fr_auto] md:gap-12">
        <div>
          <Image src="/logo.png" alt="" width={76} height={76} className="size-[76px] rounded-full" />
          <h1 className="display mt-5 text-4xl font-black text-primary-dark sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={appStoreUrl} className={`${storeButton} bg-primary-dark text-primary-foreground hover:bg-foreground`}>
              <Smartphone size={18} aria-hidden="true" />
              {copy.appStore}
            </a>
            <a href={googlePlayUrl} className={`${storeButton} border border-border bg-card text-primary-dark hover:bg-secondary`}>
              <Play size={18} aria-hidden="true" />
              {copy.googlePlay}
            </a>
          </div>
        </div>

        <section aria-label={copy.scan} className="flex flex-col items-center rounded-2xl border border-border bg-card p-4 sm:p-5">
          <Image src={`${qrPath}.svg`} alt={copy.qrAlt} width={225} height={225} className="h-auto max-w-full rounded-lg" />
          <p className="mt-3 text-center text-sm font-semibold text-muted-foreground">{copy.scan}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <a href={`${qrPath}.png`} download className={downloadButton} aria-label={copy.pngDownload}>
              <Download size={16} aria-hidden="true" /> PNG
            </a>
            <a href={`${qrPath}.svg`} download className={downloadButton} aria-label={copy.svgDownload}>
              <Download size={16} aria-hidden="true" /> SVG
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
