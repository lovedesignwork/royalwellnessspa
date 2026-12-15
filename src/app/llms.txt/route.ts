import { SITE_URL } from "@/lib/blog/types";
import { treatments, durationOptions } from "@/lib/spa-data";
import { getPublishedPosts } from "@/lib/blog/data";
import { address, guidePath } from "@/lib/visit";
import { getTranslations } from "next-intl/server";

export async function GET() {
  const t = await getTranslations({ locale: "th" });
  const pair = (path: string, en: string, th: string) =>
    "- [" +
    en +
    "](" +
    SITE_URL +
    path +
    ") · [" +
    th +
    "](" +
    SITE_URL +
    "/th" +
    path +
    ")";
  const lines = [
    "# Royal Wellness Spa Phuket",
    "",
    "> " + address[0] + ". Daily 10:00–23:00 (Asia/Bangkok). +66 90 596 9666.",
    "",
    "## Visit",
    pair("", "Home", "หน้าแรก"),
    pair(
      guidePath,
      "Plan a visit near Phuket Old Town",
      "วางแผนเที่ยวเมืองเก่าและแวะสปา",
    ),
    pair("/contact", "Directions and contact", "แผนที่และติดต่อ"),
    pair("/book", "Appointments", "จองคิว"),
    "",
    "## Treatments and online prices in THB",
    pair("/treatments", "Full menu", "เมนูทั้งหมด"),
    ...treatments.map(
      (x) =>
        pair("/treatments/" + x.id, x.name, t("treatmentNames." + x.id)) +
        " — " +
        durationOptions(x)
          .map((o) => o.minutes + " min / " + o.price)
          .join(", ") +
        (x.isCouple ? " for two" : " per person"),
    ),
    "",
    "## Wellness journal",
    ...(await getPublishedPosts()).map(
      (p) => "- [" + p.title + "](" + SITE_URL + "/blog/" + p.slug + ")",
    ),
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600",
    },
  });
}
