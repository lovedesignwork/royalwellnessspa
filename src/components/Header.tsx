"use client";

import { useState, useEffect, useRef } from "react";
import NextLink from "next/link";
import { Link, usePathname, getPathname } from "@/i18n/routing";
import Image from "next/image";
import { Menu, X, ArrowRight, CalendarDays } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const thai = useLocale() === "th";
  const hide = () => menu.current?.close();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const old = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    const media = matchMedia("(min-width:1024px)");
    media.addEventListener("change", hide);
    return () => {
      document.body.style.overflowY = old;
      media.removeEventListener("change", hide);
    };
  }, [isMobileMenuOpen]);
  const navPath = (href: string) =>
    href === "/blog" ? href : getPathname({ href, locale: thai ? "th" : "en" });
  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/treatments", label: t("treatments") },
    { href: "/phuket-town-spa", label: thai ? "คู่มือสปา" : "Spa guide" },
    { href: "/blog", label: thai ? "บทความ (EN)" : t("blog") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <>
      {/* Main Header */}
      <header
        className={`spa-header fixed inset-x-0 top-0 z-50 ${isScrolled ? "is-scrolled" : ""}`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="group flex items-center">
              <Image
                src="/Logo-Royal-Spa.png"
                alt="Royal Wellness Spa"
                width={180}
                height={60}
                className="spa-wordmark"
                priority
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center">
              <div className="spa-navigation">
                {navLinks.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <NextLink
                      key={link.href}
                      href={navPath(link.href)}
                      className="spa-nav-link"
                      aria-current={isActive ? "page" : undefined}
                    >
                      {link.label}
                    </NextLink>
                  );
                })}
              </div>
            </div>

            {/* Language Switcher & CTA Button */}
            <div className="hidden lg:flex items-center gap-4">
              <LanguageSwitcher isScrolled={true} />
              <Link href="/book" className="spa-nav-book">
                <CalendarDays size={16} />
                <span>{tCommon("bookNow")}</span>
              </Link>
            </div>

            <div className="flex items-center gap-3 lg:hidden">
              <Link className="spa-nav-book" href="/book">
                {tCommon("bookNow")}
              </Link>
              {/* Mobile Menu Button */}
              <button
                className="lg:hidden spa-menu-button"
                aria-label={thai ? "เปิดเมนู" : "Open navigation"}
                aria-controls="spa-nav"
                aria-expanded={isMobileMenuOpen}
                onClick={() => {
                  menu.current?.showModal();
                  setIsMobileMenuOpen(true);
                }}
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </nav>
        </div>
      </header>

      <dialog
        ref={menu}
        id="spa-nav"
        aria-label={thai ? "เมนู" : "Navigation"}
        onClose={() => setIsMobileMenuOpen(false)}
      >
        <div className="spa-wrap">
          <div className="flex items-center justify-between mb-5">
            <Image
              src="/Logo-Royal-Spa.png"
              className="brightness-0 invert"
              width={110}
              height={46}
              alt="Royal Wellness Spa"
            />
            <button
              className="p-3"
              onClick={hide}
              aria-label={thai ? "ปิดเมนู" : "Close navigation"}
            >
              <X />
            </button>
          </div>
          <nav>
            {navLinks.map((item, i) => (
              <NextLink
                key={item.href}
                href={navPath(item.href)}
                aria-current={
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href))
                    ? "page"
                    : undefined
                }
                onClick={hide}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                {item.label}
                <ArrowRight strokeWidth={1.4} />
              </NextLink>
            ))}
          </nav>
          <Link className="footer-book w-full my-5" href="/book" onClick={hide}>
            {tCommon("bookNow")}
          </Link>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <a
              className="border rounded-full p-3 text-center"
              href="tel:+66905969666"
            >
              {thai ? "โทร" : "Call"}
            </a>
            <a
              className="border rounded-full p-3 text-center"
              href="https://lin.ee/En1ToHH"
            >
              LINE
            </a>
          </div>
          <LanguageSwitcher isScrolled />
          <p className="mt-5 pt-4 border-t border-white/20">
            {thai
              ? "ชั้น 3 โรงแรมรอยัล ภูเก็ต ซิตี้"
              : "3rd floor, Royal Phuket City Hotel"}
            <br />
            10.00 – 23.00
          </p>
        </div>
      </dialog>
    </>
  );
}
