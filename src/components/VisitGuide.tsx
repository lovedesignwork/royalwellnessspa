import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Plus } from "lucide-react";
import { featured, guidePath, maps, address } from "@/lib/visit";
import { getTreatmentById, durationOptions } from "@/lib/spa-data";

export default async function VisitGuide({
  locale,
  full = false,
}: {
  locale: string;
  full?: boolean;
}) {
  const th = locale === "th",
    t = await getTranslations({ locale });
  const questions = th
    ? [
        [
          "สปาภูเก็ตที่ไหนดี ถ้ามีเวลาแค่ชั่วโมงเดียวในเมือง?",
          "ถ้าอยู่แถวเมืองเก่า ลองแวะมาชั้น 3 โรงแรมรอยัล ภูเก็ต ซิตี้ เลือกนวดไทย 60 นาทีถ้าชอบยืดเหยียด หรือนวดน้ำมันอโรมา 60 นาทีถ้าชอบสัมผัสเบา ๆ เผื่อเวลาสำหรับเปลี่ยนชุดด้วย",
        ],
        [
          "อยากจองสปาคู่รักในภูเก็ต ต้องเลือกกี่รายการ?",
          "เลือก Harmony Retreat หรือ Silk Radiance Ritual เพียงหนึ่งรายการสำหรับสองคน ทั้งสองโปรแกรมใช้ห้องคู่ แนะนำให้โทรเช็กห้องและเวลาว่างก่อนชำระเงิน",
        ],
        [
          "อยากนวดแผนไทยในตัวเมืองภูเก็ต ควรเลือกแบบไหน?",
          "Royal Thai Balance ใช้การกดและยืดเหยียด ส่วนโปรแกรมประคบสมุนไพรเพิ่มความอุ่นจากลูกประคบ ทั้งสองแบบเลือกได้ 60 หรือ 90 นาที",
        ],
        [
          "จองคิววันนี้ได้ไหม?",
          "ระบบออนไลน์เปิดให้เลือกวันพรุ่งนี้เป็นต้นไป หากต้องการเข้าวันนี้ กรุณาโทร 090 596 9666 หรือสอบถามทาง LINE โดยแจ้งจำนวนคนและเวลาที่ต้องการ",
        ],
      ]
    : [
        [
          "Which spa treatment fits an hour in Phuket Town?",
          "For an hour near the Old Town, choose Royal Thai Balance if you like firm pressure and stretching, or Aroma Relaxation Massage for gentle strokes with oil. Allow extra time to arrive and change.",
        ],
        [
          "Where can we have a couples massage in Phuket Town?",
          "Royal Wellness Spa has a private Couple Suite on the third floor of Royal Phuket City Hotel. Choose Harmony Retreat for massage and stretches or Silk Radiance Ritual for a scrub and oil massage. Book one package for both guests and check suite availability before paying.",
        ],
        [
          "What should I ask for when booking a Thai massage?",
          "Choose Royal Thai Balance for pressure and assisted stretches. Thai Herbal Compress Therapy adds warm compresses. Both have 60 and 90-minute options. Tell your therapist the pressure you prefer.",
        ],
        [
          "Can I book for today?",
          "Online appointments start tomorrow. For a same-day visit, call +66 90 596 9666 or ask via LINE with your preferred treatment, party size and time. The spa opens daily from 10 am to 11 pm.",
        ],
      ];
  return (
    <section className="visit-guide" id="visit">
      <div className="spa-wrap">
        <p className="blog-eyebrow">
          {th ? "ก่อนจองสปา" : "Planning your visit"}
        </p>
        <h2>
          {th
            ? "เลือกเวลาพักในเมืองภูเก็ต"
            : "An hour to yourself or an afternoon for two?"}
        </h2>
        <div className="visit-columns">
          <div>
            {(full ? featured : [13, 14, 9]).map((id) => {
              const x = getTreatmentById(id)!;
              return (
                <div key={id} className="visit-row">
                  <h3>
                    <Link href={"/treatments/" + id}>
                      {th
                        ? t("treatmentNames." + id)
                        : (
                            {
                              13: "Traditional Thai massage",
                              14: "Aromatherapy oil massage",
                              9: "Couples massage · Harmony Retreat",
                            } as Record<number, string>
                          )[id] || x.name}
                      <ArrowRight size={18} aria-hidden />
                    </Link>
                  </h3>
                  {full && (
                    <p>
                      {th ? t("treatmentDescriptions." + id) : x.description}
                    </p>
                  )}
                  <small>
                    {x.isCouple
                      ? th
                        ? "ราคารวมสองคน"
                        : "Total for two"
                      : th
                        ? "ราคาต่อคน"
                        : "Per person"}
                  </small>
                  <div className="visit-prices">
                    {durationOptions(x).map((o) => (
                      <Link
                        key={o.minutes}
                        href={"/book?treatment=" + id + "&minutes=" + o.minutes}
                        aria-label={
                          (th
                            ? "จอง " + t("treatmentNames." + id)
                            : "Book " + x.name) +
                          " " +
                          o.minutes +
                          (th ? " นาที " : " min ") +
                          o.price +
                          " THB"
                        }
                      >
                        {o.minutes} {th ? "นาที" : "min"} · ฿
                        {o.price.toLocaleString("en-US")}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
            <Link
              href={full ? "/treatments" : guidePath}
              className="visit-more"
            >
              {full
                ? th
                  ? "ดูเมนูทั้งหมด"
                  : "See the full spa menu"
                : th
                  ? "วางแผนแวะสปาใกล้เมืองเก่า"
                  : "Plan a visit near Phuket Old Town"}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div id="faq">
            {questions.map(([q, a], i) => (
              <details key={q} open={full || i === 0}>
                <summary>
                  {q}
                  <Plus size={18} aria-hidden />
                </summary>
                <p>{a}</p>
              </details>
            ))}
            <address>{address[Number(th)]}</address>
            <div className="visit-prices">
              <a href={maps}>{th ? "ดูแผนที่" : "Google Maps"}</a>
              <a href="tel:+66905969666">090 596 9666</a>
              <a href="https://lin.ee/En1ToHH">LINE</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
