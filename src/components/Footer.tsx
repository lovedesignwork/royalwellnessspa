"use client";
import NextLink from "next/link";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AnalyticsSettingsButton } from "./GoogleAnalytics";
import { address, guidePath, maps } from "@/lib/visit";
import { ArrowRight } from "lucide-react";

export default function Footer() {
  const th = useLocale() === "th",
    t = useTranslations();
  return (
    <footer className="visit-footer">
      <div className="spa-wrap">
        <div className="footer-close">
          <h2>
            {th ? "พักสักครู่ใจกลางภูเก็ต" : "Make time for a massage in Phuket Town"}
          </h2>
          <Link className="footer-book" href="/book">
            {t("common.bookNow")} <ArrowRight size={16} />
          </Link>
          <Link href="/contact">{t("nav.contact")}</Link>
        </div>
        <div className="footer-links">
          <div>
            <Image
              src="/Logo-Royal-Spa.png"
              alt="Royal Wellness Spa"
              width={142}
              height={59}
              className="brightness-0 invert"
            />
            <p>
              {th
                ? "สปาในตัวเมืองภูเก็ต ใกล้ย่านเมืองเก่า"
                : "A hotel spa near Phuket Old Town."}
            </p>
            <a href="https://www.facebook.com/royalwellnessspaphuket">
              Facebook
            </a>
            <a href="https://lin.ee/En1ToHH">LINE</a>
          </div>
          <div>
            <h3>{t("nav.treatments")}</h3>
            <Link href="/treatments/13">
              {th ? "นวดแผนไทย" : "Thai massage"}
            </Link>
            <Link href="/treatments/14">
              {th ? "นวดน้ำมันอโรมา" : "Aromatherapy"}
            </Link>
            <Link href="/treatments/9">{th ? "นวดคู่" : "Couples massage"}</Link>
            <Link href="/treatments/12">{th ? "นวดหน้า" : "Facials"}</Link>
            <Link href="/treatments">
              {th ? "ราคาทั้งหมด" : "Full price list"}
            </Link>
          </div>
          <div>
            <h3>{th ? "สำรวจ" : "Explore"}</h3>
            <Link href="/">{t("nav.home")}</Link>
            <Link href="/about">{t("nav.about")}</Link>
            <Link href={guidePath}>
              {th ? "คู่มือเที่ยวเมืองเก่า" : "Old Town spa guide"}
            </Link>
            <NextLink href="/blog">
              {th ? "บทความ (อังกฤษ)" : "Wellness journal"}
            </NextLink>
          </div>
          <div>
            <h3>{th ? "ติดต่อและแผนที่" : "Visit"}</h3>
            <a href={maps}>{address[Number(th)]}</a>
            <p>{th ? "ทุกวัน 10.00–23.00 น." : "Daily 10 am – 11 pm"}</p>
            <a href="tel:+66905969666">+66 90 596 9666</a>
            <a href="https://wa.me/66905969666">WhatsApp</a>
          </div>
          <div>
            <h3>{th ? "ข้อมูลก่อนจอง" : "Guest information"}</h3>
            <Link href={guidePath + "#faq"}>
              {th ? "คำถามที่พบบ่อย" : "Booking FAQs"}
            </Link>
            <a href={maps}>{th ? "ดูรีวิวบน Google" : "Google reviews"}</a>
            <Link href="/contact">
              {th ? "สอบถามเรื่องการจอง" : "Booking help"}
            </Link>
            <AnalyticsSettingsButton />
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} Royal Wellness Spa Phuket</span>
          <span>{th ? "โรงแรมรอยัล ภูเก็ต ซิตี้" : "Royal Phuket City Hotel"}</span>
        </div>
      </div>
    </footer>
  );
}
