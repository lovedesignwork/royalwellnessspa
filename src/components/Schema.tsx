import { getTranslations } from "next-intl/server";
import { SITE_URL } from "@/lib/blog/types";
import { absolute, socialImage } from "@/lib/seo";
import {
  spaInfo,
  treatments,
  durationOptions,
  type Treatment,
} from "@/lib/spa-data";
import { maps, guidePath } from "@/lib/visit";

export default async function Schema({
  locale,
  path = "",
  treatment,
}: {
  locale: string;
  path?: string;
  treatment?: Treatment;
}) {
  const th = locale === "th",
    t = await getTranslations({ locale });
  const home = absolute(locale, ""),
    url = absolute(locale, path),
    id = SITE_URL + "/#spa",
    menu = absolute(locale, "/treatments"),
    book = absolute(locale, "/book");
  const prices = treatments.flatMap((x) =>
    durationOptions(x).map((o) => o.price),
  );
  const spa = {
    "@type": "DaySpa",
    "@id": id,
    name: "Royal Wellness Spa",
    alternateName: [
      "Royal Wellness Spa Phuket",
      "รอยัล เวลเนส สปา",
      "รอยัลเวลเนสสปา",
    ],
    url: SITE_URL,
    telephone: "+66905969666",
    logo: SITE_URL + "/Logo-Royal-Spa.png",
    image: [socialImage, SITE_URL + "/images/spa/suite.webp"],
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "3rd Floor, Royal Phuket City Hotel, 154 Phang Nga Road, Talat Yai",
      addressLocality: "Mueang Phuket",
      addressRegion: "Phuket",
      postalCode: "83000",
      addressCountry: "TH",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 7.8829425,
      longitude: 98.3949019,
    },
    hasMap: maps,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "10:00",
      closes: "23:00",
    },
    priceRange: "THB " + Math.min(...prices) + "–" + Math.max(...prices),
    currenciesAccepted: "THB",
    containedInPlace: {
      "@type": "Place",
      name: "Royal Phuket City Hotel",
      address: "154 Phang Nga Road, Talat Yai, Mueang Phuket, Phuket 83000, Thailand",
      url: "https://royalphuketcity.com/",
    },
    sameAs: [
      "https://www.facebook.com/royalwellnessspaphuket",
      spaInfo.lineUrl,
    ],
    potentialAction: { "@type": "ReserveAction", target: book },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t("nav.treatments"),
      url: menu,
    },
  };
  function service(x: Treatment) {
    const name = th ? t("treatmentNames." + x.id) : x.name;
    const endpoint = book + "?treatment=" + x.id;
    return {
      "@type": "Service",
      "@id": menu + "/" + x.id + "#service",
      name,
      url: menu + "/" + x.id,
      description: th ? t("treatmentDescriptions." + x.id) : x.description,
      provider: { "@id": id },
      image: new URL(x.image, SITE_URL).href,
      serviceType: name,
      potentialAction: { "@type": "ReserveAction", target: endpoint },
      offers: durationOptions(x).map(({ minutes, price }) => ({
        "@type": "Offer",
        name: [
          name,
          minutes,
          th ? "นาที" : "min",
          x.isCouple
            ? th
              ? "สำหรับสองคน"
              : "for two"
            : th
              ? "ต่อคน"
              : "per person",
        ].join(" "),
        price,
        priceCurrency: "THB",
        url: endpoint + "&minutes=" + minutes,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: "THB",
          referenceQuantity: {
            "@type": "QuantitativeValue",
            value: minutes,
            unitCode: "MIN",
          },
        },
      })),
    };
  }
  const labels: Record<string, string> = {
    "/blog": t("nav.blog"),
    "/about": t("nav.about"),
    "/contact": t("nav.contact"),
    "/book": t("common.bookNow"),
    "/treatments": t("nav.treatments"),
    [guidePath]: th ? "คู่มือสปาในเมืองภูเก็ต" : "Phuket Town spa guide",
  };
  const crumbs = [
    [t("nav.home"), home],
    ...(treatment
      ? [
          [labels["/treatments"], menu],
          [service(treatment).name, url],
        ]
      : [[labels[path], url]]),
  ];
  const graph: object[] = [spa];
  if (path)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([name, item], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item,
      })),
    });
  else
    graph.push({
      "@type": "WebSite",
      name: "Royal Wellness Spa Phuket",
      url: SITE_URL,
      publisher: { "@id": id },
      inLanguage: ["th", "en"],
    });
  if (treatment) graph.push(service(treatment));
  if (path === "/treatments")
    graph.push({
      "@type": "ItemList",
      name: t("nav.treatments"),
      itemListElement: treatments.map((x, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: menu + "/" + x.id,
        name: service(x).name,
      })),
    });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
