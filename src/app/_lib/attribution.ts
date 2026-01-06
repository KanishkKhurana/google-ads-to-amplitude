const STORAGE_KEY = "across:ad-attribution";

type Attribution = {
  gclid?: string;
  wbraid?: string;
  gbraid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  landingPage?: string;
  timestamp: number;
};

function parseAttributionFromSearch(searchParams: URLSearchParams) {
  const params: Partial<Attribution> = {};
  const maybeSet = (key: keyof Attribution) => {
    const value = searchParams.get(key);
    if (value) {
      params[key] = value;
    }
  };

  maybeSet("gclid");
  maybeSet("wbraid");
  maybeSet("gbraid");
  maybeSet("utm_source");
  maybeSet("utm_medium");
  maybeSet("utm_campaign");
  maybeSet("utm_term");
  maybeSet("utm_content");

  return params;
}

function persistAttribution(attribution: Attribution) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // ignore persistence failures
  }
}

export function captureAttributionFromUrl(): Attribution | undefined {
  if (typeof window === "undefined") return;

  const searchParams = new URLSearchParams(window.location.search);
  const parsed = parseAttributionFromSearch(searchParams);

  const hasAttribution = Object.keys(parsed).length > 0;
  if (!hasAttribution) return;

  const attribution: Attribution = {
    ...parsed,
    referrer: document.referrer || undefined,
    landingPage: window.location.href,
    timestamp: Date.now(),
  };

  persistAttribution(attribution);
  return attribution;
}

export function getStoredAttribution(): Attribution | undefined {
  if (typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    return JSON.parse(stored) as Attribution;
  } catch {
    return;
  }
}
