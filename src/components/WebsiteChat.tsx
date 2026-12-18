"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type ChatwootWindow = Window & {
  chatwootSettings?: Record<string, unknown>;
  chatwootSDK?: {
    run(options: { websiteToken: string; baseUrl: string }): void;
  };
  $chatwoot?: {
    setLocale(locale: string): void;
    toggleBubbleVisibility(state: "show" | "hide"): void;
    toggle(state: "open" | "close"): void;
  };
};
const baseUrl = "https://app.chatwoot.com";
// Public website identifier from Chatwoot's install snippet. Never put agent keys here.
const websiteToken = "VN2pjuqd2UpgymK36pqZnuR8";
export default function WebsiteChat({ thai }: { thai: boolean }) {
  const path = usePathname();
  const excluded =
    /^\/(?:th\/|en\/)?(?:x?admin|internalreport|payment)(?:\/|$)/i.test(
      path || "",
    );
  useEffect(() => {
    const w = window as ChatwootWindow;
    if (excluded) {
      w.$chatwoot?.toggle("close");
      w.$chatwoot?.toggleBubbleVisibility("hide");
      return;
    }
    const locale = thai ? "th" : "en";
    w.chatwootSettings = {
      position: "right",
      type: "expanded_bubble",
      launcherTitle: thai ? "แชตกับเรา" : "Chat with us",
      locale,
      useBrowserLanguage: false,
      showUnreadMessagesDialog: false,
      welcomeTitle: "Royal Wellness Spa",
      welcomeDescription: thai
        ? "สอบถาม Siriya (New) เรื่องทรีตเมนต์ ราคา หรือการจองสปาได้เลยค่ะ"
        : "Ask Siriya (New) about treatments, prices or planning your visit.",
      darkMode: "light",
      hideMessageBubble: false,
      enableEndConversation: true,
    };
    let active = true;
    const ready = () => {
      if (!active) return;
      w.$chatwoot?.setLocale(locale);
      w.$chatwoot?.toggleBubbleVisibility("show");
    };
    const boot = () => {
      if (!active) return;
      if (w.$chatwoot) ready();
      else w.chatwootSDK?.run({ baseUrl, websiteToken });
    };
    window.addEventListener("chatwoot:ready", ready);
    let sdk = document.getElementById(
      "chatwoot-sdk",
    ) as HTMLScriptElement | null;
    if (!sdk) {
      sdk = document.createElement("script");
      sdk.id = "chatwoot-sdk";
      sdk.src = baseUrl + "/packs/js/sdk.js";
      sdk.async = true;
      document.head.appendChild(sdk);
    }
    if (w.chatwootSDK) boot();
    else sdk.addEventListener("load", boot, { once: true });
    return () => {
      active = false;
      sdk.removeEventListener("load", boot);
      window.removeEventListener("chatwoot:ready", ready);
      w.$chatwoot?.toggleBubbleVisibility("hide");
    };
  }, [excluded, thai]);
  return (
    <style>{`
    body:has([aria-modal="true"]:not([hidden]),dialog[open]) .woot--bubble-holder { visibility: hidden; }
    @media (max-width: 767px) {
      body .woot--bubble-holder .woot-widget-bubble { right: max(12px, env(safe-area-inset-right)) !important; bottom: calc(16px + env(safe-area-inset-bottom, 0px)) !important; }
      body.mobile-app-body .woot--bubble-holder .woot-widget-bubble { bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important; }
      body:has([data-cookie-consent-panel]) .woot--bubble-holder .woot-widget-bubble { bottom: calc(92px + env(safe-area-inset-bottom, 0px)) !important; }
      body.mobile-app-body:has([data-cookie-consent-panel]) .woot--bubble-holder .woot-widget-bubble { bottom: calc(154px + env(safe-area-inset-bottom, 0px)) !important; }
    }
  `}</style>
  );
}
