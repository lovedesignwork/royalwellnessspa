import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Schema from "@/components/Schema";
import VisitGuide from "@/components/VisitGuide";
import { guidePath } from "@/lib/visit";
import { pageMeta } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";

export const generateMetadata = pageMeta(guidePath);
export default async function Guide({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const th = locale === "th";
  return (
    <>
      <Header />
      <main className="spa-about">
        <Schema locale={locale} path={guidePath} />
        <section className="pt-36 pb-16 text-white">
          <div className="spa-wrap">
            <p className="mb-4 text-sm">Royal Wellness Spa Phuket</p>
            <h1 className="text-4xl md:text-6xl">
              {th
                ? "แวะสปาใกล้ย่านเมืองเก่าภูเก็ต"
                : "A spa stop near Phuket Old Town"}
            </h1>
            <p className="max-w-2xl mt-6 leading-relaxed">
              {th
                ? "หลังเดินชมตึกเก่าบนถนนถลางและซอยรมณีย์ ให้มุ่งหน้าไปทางถนนพังงา มองหาโรงแรมรอยัล ภูเก็ต ซิตี้ เลขที่ 154 สปาอยู่ชั้น 3 เปิดทุกวัน 10.00–23.00 น."
                : "After the shophouses of Thalang Road and Soi Romanee, head to 154 Phang Nga Road. Enter Royal Phuket City Hotel and go up to the third floor. The spa opens daily from 10 am to 11 pm."}
            </p>
            <p className="max-w-2xl mt-4 leading-relaxed">
              {th
                ? "ถ้าจะไปเดินหลาดใหญ่เย็นวันอาทิตย์ ลองจองช่วงบ่ายและเผื่อเวลาเดินกลับถนนถลาง หากมาหลังเดินตลาด โทรสอบถามคิวก่อน เพราะเวลาปิดสปาไม่ใช่เวลาเริ่มนวดรอบสุดท้าย"
                : "Visiting the Sunday market? Book in the afternoon and leave time to get back to Thalang Road. For a massage after the market, call ahead to check the last start time for your chosen duration."}
            </p>
          </div>
        </section>
        <VisitGuide locale={locale} full />
      </main>
      <Footer />
    </>
  );
}
