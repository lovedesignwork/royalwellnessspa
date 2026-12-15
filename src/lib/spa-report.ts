import { sign } from "node:crypto";

// Server-only. The reporting identity also handles other venues. Never accept a property from a request.
const property = "properties/561121561";
const zone = "Asia/Bangkok";
const chat = ["chatgpt.com", "www.chatgpt.com", "chat.openai.com"];
const assistants = [
  "perplexity.ai",
  "www.perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "grok.com",
  "chat.deepseek.com",
];
const actions = [
  "reservation_click",
  "phone_click",
  "line_click",
  "contact_inquiry",
  "spa_booking_confirmed",
];
const filter = (fieldName: string, values: string[]) => ({
  filter: { fieldName, inListFilter: { values, caseSensitive: false } },
});
const source = filter("sessionSource", chat);
type Row = {
  dimensionValues?: { value: string }[];
  metricValues: { value: string }[];
};
type Report = {
  rows?: Row[];
  metadata?: { timeZone?: string; subjectToThresholding?: boolean };
};
async function json(url: string, init: RequestInit) {
  const r = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok)
    throw new Error("Google reporting request failed (" + r.status + ")");
  return r.json();
}
async function token() {
  const account = JSON.parse(process.env.SPA_GA_REPORTER || "{}");
  if (!account.client_email || !account.private_key)
    throw new Error("Reporting not configured");
  const now = Math.floor(Date.now() / 1000),
    aud = "https://oauth2.googleapis.com/token";
  const encode = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const msg =
    encode({ alg: "RS256", typ: "JWT" }) +
    "." +
    encode({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud,
      iat: now,
      exp: now + 3600,
    });
  const assertion =
    msg +
    "." +
    sign("RSA-SHA256", Buffer.from(msg), account.private_key).toString(
      "base64url",
    );
  const result = await json(aud, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!result.access_token) throw new Error("Google authorization failed");
  return result.access_token;
}
export async function spaReport(days: number, now = new Date()) {
  if (![7, 30, 90].includes(days)) throw new RangeError();
  const today = Date.parse(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(now) + "T00:00:00Z",
  );
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(today - (days - i) * 86400000).toISOString().slice(0, 10),
  );
  const startDate = dates[0],
    endDate = dates[days - 1];
  const auth = await token();
  function request(
    dimension: string,
    dimensionFilter?: object,
    metrics = ["sessions"],
  ) {
    return {
      dateRanges: [{ startDate, endDate }],
      dimensions: dimension ? [{ name: dimension }] : [],
      metrics: metrics.map((name) => ({ name })),
      dimensionFilter,
      limit: dimension === "landingPage" ? 10 : 100,
      orderBys: dimension
        ? [{ metric: { metricName: metrics[0] }, desc: true }]
        : undefined,
    };
  }
  async function batch(requests: object[]): Promise<Report[]> {
    const { reports } = await json(
      "https://analyticsdata.googleapis.com/v1beta/" +
        property +
        ":batchRunReports",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + auth,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requests }),
      },
    );
    if (
      reports?.length !== requests.length ||
      reports.some((r: Report) => r.metadata?.timeZone !== zone)
    )
      throw new Error("Check reporting timezone or response");
    return reports;
  }
  const reports = (
    await Promise.all([
      batch([
        request("", source, [
          "sessions",
          "engagedSessions",
          "engagementRate",
          "keyEvents",
        ]),
        request("date", source),
        request("landingPage", source),
        request("sessionSource", filter("sessionSource", assistants)),
        request(
          "eventName",
          { andGroup: { expressions: [source, filter("eventName", actions)] } },
          ["eventCount"],
        ),
      ]),
      batch([
        request("", filter("sessionDefaultChannelGroup", ["Organic Search"])),
        request(""),
        request("eventName", filter("eventName", actions), ["eventCount"]),
      ]),
    ])
  ).flat();
  function value(row?: Row, i = 0) {
    if (!row) return 0;
    const n = Number(row.metricValues[i]?.value);
    if (!Number.isFinite(n)) throw new Error("Invalid GA4 metric");
    return n;
  }
  function list(index: number) {
    return (reports[index].rows || []).map((r) => ({
      name: r.dimensionValues?.[0].value || "(not set)",
      count: value(r),
    }));
  }
  const daily = list(1),
    events = list(4),
    allEvents = list(7);
  const main = reports[0].rows?.[0];
  return {
    startDate,
    endDate,
    zone,
    sessions: value(main),
    engaged: value(main, 1),
    rate: value(main, 2),
    keyEvents: value(main, 3),
    organic: value(reports[5].rows?.[0]),
    total: value(reports[6].rows?.[0]),
    trend: dates.map((date) => ({
      date,
      count: daily.find((x) => x.name === date.replaceAll("-", ""))?.count || 0,
    })),
    landing: list(2).map((r) => ({ ...r, name: r.name.split("?")[0] })),
    other: list(3),
    events: actions.map((name) => ({
      name,
      count: events.find((x) => x.name === name)?.count || 0,
      total: allEvents.find((x) => x.name === name)?.count || 0,
    })),
    thresholded: reports.some((r) => r.metadata?.subjectToThresholding),
  };
}
