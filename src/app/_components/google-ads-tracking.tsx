"use client";

import { useEffect } from "react";

import { GOOGLE_ADS_CONVERSION_ID, GOOGLE_ADS_CONVERSION_LABEL } from "../_constants";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: unknown[];
  }
}

const CLICKABLE_SELECTOR = "button, a, [role='button']";

export function GoogleAdsTracking() {
  useEffect(() => {
    if (!GOOGLE_ADS_CONVERSION_ID) return;

    const sendConfig = () => {
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== "function") {
        window.gtag = function gtag() {
          window.dataLayer?.push(arguments);
        };
      }

      window.gtag("config", GOOGLE_ADS_CONVERSION_ID);
    };

    sendConfig();

    if (!GOOGLE_ADS_CONVERSION_LABEL) return;

    const sendConversion = (payload: Record<string, unknown>) => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "conversion", payload);
      } else if (window.dataLayer) {
        window.dataLayer.push(["event", "conversion", payload]);
      }
    };

    const clickHandler = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const clickable = target?.closest(CLICKABLE_SELECTOR) as HTMLElement | null;
      if (!clickable) return;

      const label =
        clickable.textContent?.trim().replace(/\s+/g, " ").slice(0, 100) ||
        clickable.getAttribute("aria-label") ||
        undefined;

      const payload: Record<string, unknown> = {
        send_to: `${GOOGLE_ADS_CONVERSION_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`,
      };

      if (label) {
        payload.event_label = label;
      }

      sendConversion(payload);
    };

    document.addEventListener("click", clickHandler, true);

    return () => document.removeEventListener("click", clickHandler, true);
  }, []);

  return null;
}
