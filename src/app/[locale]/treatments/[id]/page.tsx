import Schema from "@/components/Schema";
import { metadataFor, treatmentTitle } from "@/lib/seo";
import { durationOptions as options } from "@/lib/spa-data";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  treatments,
  getTreatmentById,
  getTreatmentsByCategory,
  type Category,
} from "@/lib/spa-data";
import { Clock, ArrowRight, Check, Star, ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

const categoryKeys: Record<string, string> = {
  Promotion: "promotion",
  "Travel Recovery": "travelRecovery",
  "Skin & Radiance": "skinRadiance",
  "Couple & Special": "coupleSpecial",
  "Facial Treatments": "facialTreatments",
  "Classic Thai Heritage": "classicThaiHeritage",
};

export async function generateStaticParams() {
  return treatments.map((treatment) => ({
    id: treatment.id.toString(),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const treatment = /^[1-9]\d?$/.test(id)
    ? getTreatmentById(Number(id))
    : undefined;
  const t = await getTranslations({ locale });

  if (!treatment) {
    return { title: "Treatment Not Found" };
  }

  const treatmentName =
    locale === "th" ? t(`treatmentNames.${treatment.id}`) : treatment.name;
  const treatmentDescription =
    locale === "th"
      ? t(`treatmentDescriptions.${treatment.id}`)
      : treatment.description;

  const price = options(treatment)
    .map(
      (o) =>
        o.minutes +
        (locale === "th" ? " นาที " : " min ") +
        "฿" +
        o.price.toLocaleString("en-US"),
    )
    .join(", ");
  return metadataFor(locale, "/treatments/" + id, [
    treatmentTitle(treatment, treatmentName, locale === "th"),
    price +
      (treatment.isCouple
        ? locale === "th"
          ? " สำหรับสองคน"
          : " for two"
        : "") +
      ". " +
      treatmentDescription,
  ]);
}

export default async function TreatmentDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const treatment = /^[1-9]\d?$/.test(id)
    ? getTreatmentById(Number(id))
    : undefined;
  const t = await getTranslations({ locale });

  if (!treatment) {
    notFound();
  }

  const durationOptions = options(treatment);

  const relatedTreatments = getTreatmentsByCategory(
    treatment.category as Category,
  )
    .filter((t) => t.id !== treatment.id)
    .slice(0, 3);

  const treatmentName =
    locale === "th" ? t(`treatmentNames.${treatment.id}`) : treatment.name;

  const treatmentDescription =
    locale === "th"
      ? t(`treatmentDescriptions.${treatment.id}`)
      : treatment.description;

  const categoryName =
    locale === "th" && categoryKeys[treatment.category]
      ? t(`categories.${categoryKeys[treatment.category]}`)
      : treatment.category;

  const highlights =
    locale === "th"
      ? (t.raw(`treatmentHighlights.${treatment.id}`) as string[])
      : treatment.highlights;

  return (
    <>
      <Header />
      <Schema
        locale={locale}
        path={"/treatments/" + id}
        treatment={treatment}
      />
      <main className="spa-treatment min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative pt-32 pb-12 text-white bg-charcoal">
          <Image
            src={treatment.image}
            alt={treatmentName}
            fill
            sizes="100vw"
            className="object-cover opacity-35"
            priority
          />
          <div className="spa-wrap relative">
            <Link
              className="inline-flex gap-2 items-center mb-12"
              href="/treatments"
            >
              <ArrowLeft size={18} />
              {t("treatmentDetail.backToTreatments")}
            </Link>
            <p className="text-sm mb-2">
              {categoryName} · {locale === "th" ? "ตัวเมืองภูเก็ต" : "Phuket Town"}
            </p>
            <h1 className="text-4xl md:text-6xl mb-4">{treatmentName}</h1>
            <p className="max-w-2xl leading-relaxed">{treatmentDescription}</p>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Left Column - Details */}
              <div className="lg:col-span-2 space-y-10">
                {/* Duration & Pricing */}
                <div className="bg-white rounded-2xl shadow-md p-8">
                  <h2 className="font-display text-2xl text-charcoal mb-6 flex items-center gap-3">
                    <Clock className="w-6 h-6 text-gold" />
                    {t("treatmentDetail.duration")} &{" "}
                    {t("treatmentDetail.price")}
                  </h2>

                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {durationOptions.map((option, index) => (
                      <div
                        key={index}
                        className="border-2 border-cream rounded-xl p-5 text-center hover:border-gold/50 transition-colors"
                      >
                        <p className="font-body text-charcoal/60 text-sm mb-1">
                          {option.minutes} {locale === "th" ? "นาที" : "min"}
                        </p>
                        <p className="font-display text-3xl text-gold">
                          ฿{option.price.toLocaleString("en-US")}
                        </p>
                        <Link
                          className="visit-more"
                          href={
                            "/book?treatment=" +
                            treatment.id +
                            "&minutes=" +
                            option.minutes
                          }
                        >
                          {locale === "th" ? "จอง" : "Book"}{" "}
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    ))}
                  </div>

                  {treatment.priceNote && (
                    <p className="mt-4 font-body text-sm text-charcoal/60 italic">
                      {locale === "th"
                        ? `ราคา${treatment.priceNote === "per couple" ? t("common.perCouple") : treatment.priceNote === "for 2 people" ? t("common.forTwoPeople") : t("common.perPerson")}`
                        : `Price is ${treatment.priceNote}`}
                    </p>
                  )}
                </div>

                {/* Key Techniques */}
                <div className="bg-white rounded-2xl shadow-md p-8">
                  <h2 className="font-display text-2xl text-charcoal mb-6">
                    {t("treatmentDetail.highlights")}
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {highlights.map((highlight, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-4 h-4 text-gold" />
                        </div>
                        <span className="font-body text-charcoal/80">
                          {highlight}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-cream/50 p-6 rounded-2xl">
                  <h3 className="text-xl mb-3">
                    {locale === "th"
                      ? "ก่อนเข้ารับบริการ"
                      : "Before your appointment"}
                  </h3>
                  <p>
                    {locale === "th"
                      ? "พบเราที่ชั้น 3 โรงแรมรอยัล ภูเก็ต ซิตี้ เปิดทุกวัน 10.00–23.00 น."
                      : "Visit the third floor of Royal Phuket City Hotel, open daily from 10 am to 11 pm."}{" "}
                    {treatment.isCouple &&
                      (locale === "th"
                        ? "เลือกเพียงหนึ่งรายการสำหรับสองคน กรุณาเช็กเวลาว่างกับสปาก่อนจอง"
                        : "Select one package for two people. Check availability for both guests with the spa before paying.")}
                  </p>
                  <Link className="visit-more" href="/phuket-town-spa">
                    {locale === "th"
                      ? "เปรียบเทียบโปรแกรมและดูแผนที่"
                      : "Compare treatments and find us"}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              {/* Right Column - Sticky Booking Card */}
              <div className="lg:col-span-1">
                <div className="sticky top-28">
                  <div className="bg-charcoal rounded-2xl shadow-xl p-8 text-white">
                    <h3 className="font-display text-2xl mb-2">
                      {locale === "th" ? "พร้อมจองแล้วหรือยัง?" : "Ready to Book?"}
                    </h3>
                    <p className="font-body text-white/70 text-sm mb-6">
                      {locale === "th"
                        ? `สัมผัสประสบการณ์ ${treatmentName} และฟื้นฟูสุขภาพของคุณ`
                        : `Experience the ${treatmentName} and restore your well-being.`}
                    </p>

                    <div className="border-t border-white/10 pt-6 mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-body text-white/70 text-sm">
                          {locale === "th" ? "เริ่มต้นที่" : "Starting from"}
                        </span>
                        <span className="font-display text-3xl text-gold">
                          ฿{treatment.priceValue.toLocaleString()}
                        </span>
                      </div>
                      <p className="font-body text-white/50 text-xs">
                        {locale === "th" ? treatment.duration.replace("min", "นาที") : treatment.duration}
                      </p>
                    </div>

                    <Link
                      href={`/book?treatment=${treatment.id}`}
                      className="block w-full text-center bg-gold hover:bg-gold-dark text-white font-body py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-gold/30"
                    >
                      {t("treatmentDetail.bookNow")}
                    </Link>

                    {/* Hotel Guest Discount */}
                    <div className="mt-6 bg-white/5 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-4 h-4 text-gold" />
                        <span className="font-body text-sm font-medium">
                          {t("hotelDiscount.hotelGuestDiscount")}
                        </span>
                      </div>
                      <p className="font-body text-white/60 text-xs">
                        {locale === "th"
                          ? "ผู้เข้าพักโรงแรม Royal Phuket City รับส่วนลด 10% สำหรับทุกทรีทเมนต์"
                          : "Royal Phuket City Hotel guests receive 10% off all treatments."}
                      </p>
                    </div>
                  </div>

                  {/* Quick Info */}
                  <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
                    <h4 className="font-body text-sm font-medium text-charcoal mb-4">
                      {locale === "th" ? "ข้อมูลด่วน" : "Quick Info"}
                    </h4>
                    <div className="space-y-3 text-sm font-body">
                      <div className="flex flex-wrap gap-2 justify-between">
                        <span className="text-charcoal/60">
                          {locale === "th" ? "หมวดหมู่" : "Category"}
                        </span>
                        <span className="text-charcoal font-medium">
                          {categoryName}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-between">
                        <span className="text-charcoal/60">
                          {t("treatmentDetail.duration")}
                        </span>
                        <span className="text-charcoal font-medium">
                          {locale === "th" ? treatment.duration.replace("min", "นาที") : treatment.duration}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-between">
                        <span className="text-charcoal/60">
                          {locale === "th" ? "ช่วงราคา" : "Price Range"}
                        </span>
                        <span className="text-charcoal font-medium">
                          {treatment.price}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Treatments */}
        {relatedTreatments.length > 0 && (
          <section className="py-16 bg-cream/50">
            <div className="max-w-7xl mx-auto px-6">
              <div className="text-center mb-10">
                <h2 className="font-display text-3xl text-charcoal mb-2">
                  {locale === "th"
                    ? `เพิ่มเติมใน${categoryName}`
                    : `More in ${treatment.category}`}
                </h2>
                <p className="font-body text-charcoal/60">
                  {locale === "th"
                    ? "ค้นพบทรีทเมนต์อื่นๆ ที่คุณอาจชอบ"
                    : "Explore other treatments you might enjoy"}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedTreatments.map((related) => {
                  const relatedName =
                    locale === "th"
                      ? t(`treatmentNames.${related.id}`)
                      : related.name;
                  return (
                    <Link
                      key={related.id}
                      href={`/treatments/${related.id}`}
                      className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={related.image}
                          sizes="(min-width: 768px) 33vw, 100vw"
                          alt={relatedName}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="font-display text-xl text-white">
                            {relatedName}
                          </h3>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-charcoal/60">
                            <Clock className="w-4 h-4" />
                            <span className="font-body text-sm">
                              {locale === "th" ? related.duration.replace("min", "นาที") : related.duration}
                            </span>
                          </div>
                          <span className="font-display text-xl text-gold">
                            {related.price.split(" /")[0]}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="text-center mt-10">
                <Link
                  href="/treatments"
                  className="inline-flex items-center gap-2 font-body text-gold hover:text-gold-dark transition-colors"
                >
                  {locale === "th" ? "ดูทรีทเมนต์ทั้งหมด" : "View All Treatments"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="py-16 bg-charcoal">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="font-display text-4xl text-white mb-4">
              {locale === "th"
                ? "สัมผัสการผ่อนคลายที่แท้จริง"
                : "Experience True Relaxation"}
            </h2>
            <p className="font-body text-white/70 mb-8 max-w-2xl mx-auto">
              {locale === "th"
                ? `จอง${treatmentName}วันนี้ และให้ผู้เชี่ยวชาญของเราฟื้นฟูร่างกายและจิตใจของคุณ`
                : `Book your ${treatmentName} today and let our expert therapists restore your body and mind.`}
            </p>
            <Link
              href={`/book?treatment=${treatment.id}`}
              className="inline-flex items-center gap-3 bg-gold hover:bg-gold-dark text-white font-body px-8 py-4 rounded-full transition-all hover:shadow-xl hover:shadow-gold/30"
            >
              {t("common.bookNow")}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
