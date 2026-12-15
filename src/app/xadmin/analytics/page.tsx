import "server-only";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireBlogAdmin } from "@/lib/blog/admin";
import { spaReport } from "@/lib/spa-report";

export const dynamic = "force-dynamic";
export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireBlogAdmin().catch(() => redirect("/xadmin/login"));
  const requested = Number((await searchParams).days);
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const report = await spaReport(days).catch(() => null);
  return (
    <main className="spa-report">
      <Link href="/xadmin">Back to dashboard</Link>
      <header>
        <p>Royal Wellness Spa Phuket · Google Analytics 4</p>
        <h1>ChatGPT traffic</h1>
        <nav aria-label="Complete days">
          {[7, 30, 90].map((n) => (
            <Link
              key={n}
              prefetch={false}
              aria-current={days === n ? "page" : undefined}
              href={"/xadmin/analytics?days=" + n}
            >
              {n} days
            </Link>
          ))}
        </nav>
      </header>
      {!report ? (
        <p role="alert">
          Reporting is unavailable. Check the spa property and Google reporting
          permissions. No figures were returned.
        </p>
      ) : (
        <Report data={report} />
      )}
    </main>
  );
}
function Report({ data: d }: { data: Awaited<ReturnType<typeof spaReport>> }) {
  const max = Math.max(1, ...d.trend.map((x) => x.count));
  return (
    <>
      <p>
        {d.startDate} through {d.endDate} · {d.zone} · Complete days
      </p>
      <p>
        All channels recorded {d.total} sessions, including {d.organic} from
        organic search. Tracking was interrupted after 18 November 2026. A zero
        during the gap does not establish that nobody visited.
      </p>
      {d.thresholded && <p>Google may have withheld small counts.</p>}
      <div className="report-grid">
        {Object.entries({
          "ChatGPT sessions": d.sessions,
          "Engaged sessions": d.engaged,
          "Engagement rate": d.sessions
            ? (100 * d.rate).toFixed(1) + "%"
            : "No sessions",
          "Key events": d.keyEvents,
          "Confirmed bookings": d.events.find(
            (x) => x.name === "spa_booking_confirmed",
          )?.count,
        }).map(([label, n]) => (
          <div key={label}>
            {label}
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <section>
        <h2>Daily ChatGPT sessions</h2>
        <div className="report-bars">
          {d.trend.map((x) => (
            <i
              key={x.date}
              title={x.date + " · " + x.count}
              style={{ height: (x.count / max) * 100 + "%" }}
            />
          ))}
        </div>
        <div className="flex justify-between">
          <span>{d.startDate}</span>
          <span>{d.endDate}</span>
        </div>
        <details>
          <summary>Daily counts</summary>
          {d.trend.map((x) => (
            <p key={x.date}>
              {x.date} · {x.count}
            </p>
          ))}
        </details>
      </section>
      <div className="report-grid">
        {[d.landing, d.other].map((rows, i) => (
          <section key={i}>
            <h2>
              {i ? "Other assistants by source" : "ChatGPT landing pages"}
            </h2>
            {rows.length ? (
              rows.map((x) => (
                <p key={x.name}>
                  {x.name} · {x.count} sessions
                </p>
              ))
            ) : (
              <p>No attributed sessions in this period.</p>
            )}
          </section>
        ))}
      </div>
      <section>
        <h2>Reservation and contact events</h2>
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>ChatGPT</th>
              <th>All channels</th>
            </tr>
          </thead>
          <tbody>
            {d.events.map((x, i) => (
              <tr key={x.name}>
                <td>
                  {
                    [
                      "Booking clicks",
                      "Telephone clicks",
                      "LINE clicks",
                      "Contact inquiries",
                      "Paid bookings confirmed",
                    ][i]
                  }
                </td>
                <td>{x.count}</td>
                <td>{x.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p>
        Session sources include chatgpt.com, www.chatgpt.com and
        chat.openai.com. GA4 session counts exclude separate server logs and
        crawler requests. Events can occur more than once per session. Key
        events follow the property’s settings. Confirmations require consent and
        a verified paid return in this browser. Use the booking register for
        actual sales.
      </p>
    </>
  );
}
