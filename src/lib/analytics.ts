type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};
const HOSTS = new Set([
  "royalwellnessspaphuket.com",
  "www.royalwellnessspaphuket.com",
]);

export function isPublicSpaPath(path: string) {
  // The default English locale is unprefixed; Thai uses /th.
  const publicPath = path.replace(/^\/(en|th)(?=\/|$)/, "") || "/";
  return /^(\/|\/(about|contact|book|phuket-town-spa)\/?|\/(treatments|blog)(\/[a-z0-9-]+)?\/?)$/.test(
    publicPath,
  );
}
export function safeReferrer(referrer: string) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol)
      ? url.origin +
          (HOSTS.has(url.hostname) && isPublicSpaPath(url.pathname)
            ? url.pathname
            : "/")
      : "";
  } catch {
    return "";
  }
}

// Only explicit public-page events. Enhanced measurement is disabled in GA4.
export function createSpaTracker(win: Window, doc: Document, id: string) {
  const browser = win as AnalyticsWindow;
  let initialized = false;
  let lastPath = "";
  let enabled = false;
  const adsDenied = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  const disable = () => {
    browser[`ga-disable-${id}`] = true;
    if (enabled)
      browser.gtag?.("consent", "update", {
        ...adsDenied,
        analytics_storage: "denied",
      });
    enabled = false;
  };
  const track = (path: string, consent: boolean, paid = false) => {
    if (
      !consent ||
      !/^G-[A-Z0-9]+$/.test(id) ||
      !HOSTS.has(win.location.hostname) ||
      !isPublicSpaPath(path)
    ) {
      disable();
      return;
    }
    const campaign =
      win.location.search &&
      new URLSearchParams(win.location.search).get("utm_source")?.toLowerCase();
    const source = [
      "chatgpt.com",
      "www.chatgpt.com",
      "chat.openai.com",
      "perplexity.ai",
      "gemini.google.com",
      "claude.ai",
      "copilot.microsoft.com",
    ].find((s) => s === campaign);
    const page = {
      page_location:
        win.location.origin +
        path +
        (source && !paid
          ? "?utm_source=" + source + "&utm_medium=referral"
          : ""),
      page_referrer: paid
        ? win.location.origin + "/book"
        : lastPath
          ? win.location.origin + lastPath
          : safeReferrer(doc.referrer),
      page_title: `Royal Wellness Spa · ${path.replace(/^\/(en|th)(?=\/|$)/, "").split("/")[1] || "Home"}`,
    };
    browser[`ga-disable-${id}`] = false;
    if (!initialized) {
      browser.dataLayer = browser.dataLayer || [];
      // Preserve Google's documented Arguments-based command queue format.
      browser.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        browser.dataLayer!.push(arguments);
      };
      browser.gtag("consent", "default", {
        ...adsDenied,
        analytics_storage: "denied",
      });
      browser.gtag("js", new Date());
      browser.gtag("consent", "update", {
        ...adsDenied,
        analytics_storage: "granted",
      });
      browser.gtag("set", page);
      browser.gtag("config", id, {
        ...page,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      const script = doc.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      script.id = "spa-google-analytics";
      doc.head.appendChild(script);
      initialized = true;
    } else {
      if (!enabled) browser.gtag?.("consent", "update", {
        ...adsDenied,
        analytics_storage: "granted",
      });
      browser.gtag?.("set", page);
    }
    enabled = true;
    if (paid) {
      browser.gtag?.("event", "spa_booking_confirmed", {
        ...page,
        send_to: id,
        ignore_referrer: true,
      });
      return;
    }
    if (lastPath === path) return;
    lastPath = path;
    browser.gtag?.("event", "page_view", { ...page, send_to: id });
  };
  function action(
    event:
      "line_click" | "phone_click" | "reservation_click" | "contact_inquiry",
  ) {
    if (!initialized || !lastPath || browser[`ga-disable-${id}`] !== false)
      return;
    browser.gtag?.("event", event, {
      send_to: id,
      page_location: win.location.origin + lastPath,
    });
  }
  return { track, disable, action };
}
