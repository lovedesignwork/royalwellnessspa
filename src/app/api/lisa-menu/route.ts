import { spaInfo, treatments, addOns, durationOptions } from "@/lib/spa-data";
import th from "../../../../messages/th.json";
import en from "../../../../messages/en.json";
async function catalogue() {
  const names: Record<string, string> = th.treatmentNames;
  return {
    ...spaInfo,
    currency: "THB",
    booking: "https://www.royalwellnessspaphuket.com/book",
    hotelGuestOffer: en.hotelDiscount.description,
    treatments: treatments.map((t) => ({
      name: t.name,
      thai: names[t.id],
      category: t.category,
      description: t.description,
      priceBasis: t.priceNote || (t.isCouple ? "per couple" : "per person"),
      promotion: t.isPromotion || false,
      options: durationOptions(t).map((o) => ({
        minutes: o.minutes,
        THB: o.price,
        eligibleHotelGuestTHB: Math.round(o.price * 90) / 100,
      })),
    })),
    addOns: addOns.map((t) => ({
      name: t.name,
      thai: names[t.id],
      duration: t.duration,
      priceTHB: t.price,
      pairsWith: t.pairsWith,
    })),
    note: "Top-ups are add-ons, not standalone treatments. Recovery package offers have no published expiry in this menu. Do not promise a treatment time, medical results or suitability.",
  };
}
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const secret = process.env.LISA_SPA_SERVICE;
  if (
    !secret ||
    request.headers.get("authorization") !== "Bearer " + secret.trim()
  )
    return new Response(null, { status: 404 });
  return Response.json(await catalogue(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
