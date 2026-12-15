import type { Metadata } from "next";
import { SITE_URL } from "./blog/types";
import { guidePath } from "./visit";
import type { Treatment } from "./spa-data";

const pages: Record<string, string[][]> = {
  "": [
    [
      "Royal Wellness Spa Phuket | Luxury Spa in Phuket Town",
      "Book a Thai massage, aromatherapy or a couples spa experience near Phuket Old Town. Visit the third floor of Royal Phuket City Hotel daily from 10 am to 11 pm.",
    ],
    [
      "รอยัล เวลเนส สปา ภูเก็ต | สปาในตัวเมืองภูเก็ต ใกล้เมืองเก่า",
      "นวดแผนไทย นวดน้ำมันอโรมา และสปาคู่รักที่โรงแรมรอยัล ภูเก็ต ซิตี้ ชั้น 3 ถนนพังงา เปิดทุกวัน 10.00–23.00 น. ดูราคาและจองคิวโดยตรง",
    ],
  ],
  "/about": [
    [
      "Our Hotel Spa in Phuket Town | Royal Wellness Spa",
      "Step inside Royal Wellness Spa at Royal Phuket City Hotel. Explore massage styles, facial treatments and the private Couple Suite on the third floor.",
    ],
    [
      "รู้จักสปาในโรงแรมรอยัล ภูเก็ต ซิตี้ | รอยัล เวลเนส สปา",
      "รู้จักห้องสปาสำหรับสองคนและบริการนวดไทย นวดอโรมา และดูแลผิวหน้า บนชั้น 3 ของโรงแรมรอยัล ภูเก็ต ซิตี้",
    ],
  ],
  "/contact": [
    [
      "Directions & Opening Hours | Royal Wellness Spa Phuket",
      "Find us at 154 Phang Nga Road near Phuket Old Town. Open daily 10 am to 11 pm. Call +66 90 596 9666 or ask about your visit via LINE.",
    ],
    [
      "แผนที่ เบอร์โทร และเวลาเปิด | รอยัล เวลเนส สปา ภูเก็ต",
      "หาร้านนวดในตัวเมืองภูเก็ตใกล้ย่านเมืองเก่า ดูแผนที่ไปโรงแรมรอยัล ภูเก็ต ซิตี้ ถนนพังงา โทร 090 596 9666 หรือสอบถามทาง LINE",
    ],
  ],
  "/book": [
    [
      "Book a Spa Appointment in Phuket Town | Royal Wellness Spa",
      "Choose a treatment, duration and appointment time at Royal Phuket City Hotel. Review prices in Thai baht for your party before payment.",
    ],
    [
      "จองคิวนวดและสปาในเมืองภูเก็ต | รอยัล เวลเนส สปา",
      "เลือกบริการนวดหรือแพ็กเกจสปา ระยะเวลา วันและเวลาเข้ารับบริการที่โรงแรมรอยัล ภูเก็ต ซิตี้ ตรวจยอดก่อนชำระเงิน",
    ],
  ],
  "/treatments": [
    [
      "Massage in Phuket Town | Spa Menu & Prices | Royal Wellness",
      "Compare Thai massage, oil massage, facials and treatments for two at Royal Wellness Spa Phuket. View durations and prices in baht, then book directly.",
    ],
    [
      "เมนูนวดและราคาสปาในตัวเมืองภูเก็ต | รอยัล เวลเนส สปา",
      "ดูราคานวดแผนไทย นวดน้ำมัน ประคบสมุนไพร ทรีตเมนต์หน้า และแพ็กเกจสำหรับสองคน เลือกระยะเวลาและจองสปาในภูเก็ตได้โดยตรง",
    ],
  ],
  [guidePath]: [
    [
      "Spa near Phuket Old Town | Massage & Couples Guide",
      "Plan a spa visit around a walk through Phuket Old Town. Compare massage styles, prices for one or two and the time to allow before your next stop.",
    ],
    [
      "สปาภูเก็ตที่ไหนดีใกล้เมืองเก่า | เลือกนวดไทย นวดน้ำมัน หรือสปาคู่",
      "วางแผนแวะสปาหลังเดินย่านเมืองเก่าภูเก็ต เปรียบเทียบราคานวดคนเดียวและนวดคู่ ดูวิธีเดินทางจากถนนถลางและวิธีจองห้องคู่",
    ],
  ],
};
export const paths = Object.keys(pages);
export const absolute = (locale: string, path: string) =>
  SITE_URL + (locale === "th" ? "/th" : "") + path;
export const languages = (path: string) => ({
  en: absolute("en", path),
  th: absolute("th", path),
  "x-default": absolute("en", path),
});
export const socialImage = SITE_URL + "/images/spa/royal-wellness-phuket.jpg";
export function metadataFor(
  locale: string,
  path: string,
  custom?: string[],
): Metadata {
  const [title, description] = custom ?? pages[path][Number(locale === "th")];
  const url = absolute(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languages(path) },
    ...(path === ""
      ? { other: { "msvalidate.01": "FA3F31AAD5E1B69139816E257C6654E0" } }
      : {}),
    openGraph: {
      type: "website",
      siteName: "Royal Wellness Spa Phuket",
      title,
      description,
      url,
      locale: locale === "th" ? "th_TH" : "en_US",
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 630,
          alt:
            locale === "th"
              ? "นวดหน้าที่รอยัล เวลเนส สปา"
              : "Facial massage at Royal Wellness Spa",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}
export const pageMeta =
  (path: string) =>
  async ({ params }: { params: Promise<{ locale: string }> }) =>
    metadataFor((await params).locale, path);
export function treatmentTitle(t: Treatment, name: string, thai: boolean) {
  const intents: Record<number, string> = {
    13: "Thai Massage",
    14: "Aromatherapy Massage",
    9: "Couples Massage",
    8: "Couples Spa Ritual",
    15: "Thai Herbal Compress Massage",
  };
  return thai
    ? name + " ในตัวเมืองภูเก็ต | รอยัล เวลเนส สปา"
    : intents[t.id]
      ? intents[t.id] + " in Phuket Town | " + t.name
      : name + " in Phuket Town | Royal Wellness Spa";
}
