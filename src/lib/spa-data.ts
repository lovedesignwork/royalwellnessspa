export interface Treatment {
  id: number;
  name: string;
  category: string;
  duration: string;
  price: string;
  priceValue: number;
  description: string;
  highlights: string[];
  targetGuest: string;
  bestBookingTime: string;
  notes: string;
  image: string;
  isSignature?: boolean;
  isCouple?: boolean;
  isPromotion?: boolean;
  badge?: string;
  priceNote?: string;
}

export interface AddOn {
  id: number;
  name: string;
  duration: string;
  price: number;
  description: string;
  techniques: string[];
  pairsWith: string;
  image: string;
}

export const categories = [
  "Promotion",
  "Travel Recovery",
  "Skin & Radiance",
  "Couple & Special",
  "Facial Treatments",
  "Classic Thai Heritage",
  "Top-Up / Add-On",
] as const;

export type Category = (typeof categories)[number];

export const spaInfo = {
  name: "Royal Wellness Spa",
  location: "3rd Floor, Royal Phuket City Hotel",
  phone: "090-596-9666",
  whatsapp: "090-596-9666",
  lineUrl: "https://lin.ee/En1ToHH",
  email: "marketing@royalphuketcity.com",
  hours: "Open Daily: 10:00 AM – 11:00 PM",
  brandColors: {
    gold: "#D4B371",
    black: "#000000",
    white: "#FFFFFF",
  },
};

const treatmentImages: Record<string, string> = {
  Promotion: "/images/Treatment/Thai Herbal Compress Therapy.jpg",
  "Travel Recovery": "/images/Royal Spa 1.jpg",
  "Skin & Radiance": "/images/Royal Spa 2.jpg",
  "Couple & Special": "/images/Royal Spa 3.jpg",
  "Facial Treatments": "/images/Royal Spa 4.jpg",
  "Classic Thai Heritage": "/images/Royal Spa 5.jpg",
  "Top-Up / Add-On": "/images/Royal Spa 6.jpg",
};

const specificImages: Record<number, string> = {
  1: "/images/shutterstock_2452280715_resize.jpg",
  2: "/images/shutterstock_2364665635_resize.jpg",
  3: "/images/Treatment/Voyage Revival.jpg",
  4: "/images/Treatment/Wander Relief.jpg",
  5: "/images/Treatment/Active Body Revival.jpg",
  6: "/images/shutterstock_2589885543_resize.jpg",
  7: "/images/Treatment/Royal Glow Ritual.jpg",
  8: "/images/Treatment/Silk Radiance Ritual.jpg",
  9: "/images/Treatment/Harmony Retreat.jpg",
  10: "/images/shutterstock_2530376767_resize.jpg",
  11: "/images/Royal Spa 4.jpg",
  12: "/images/Treatment/Royal Signature Facial.jpg",
  13: "/images/Royal Spa 5.jpg",
  14: "/images/Treatment/Aroma Relaxation Massage.jpg",
  15: "/images/Treatment/Thai Herbal Compress Therapy.jpg",
  16: "/images/Royal Spa 7.jpg",
  17: "/images/Royal Spa 8.jpg",
  18: "/images/Treatment/Thai Herbal Compress Therapy.jpg",
  19: "/images/Royal Spa 10.jpg",
  20: "/images/Treatment/Thai Herbal Compress Therapy.jpg",
  21: "/images/Royal Spa 3.jpg",
  22: "/images/Treatment/Aroma Relaxation Massage.jpg",
  23: "/images/Royal Spa 3.jpg",
};

export const treatments: Treatment[] = [
  // ===== Promotion — Recovery Packages (4 packages) =====
  {
    id: 20,
    name: "Recovery Starter",
    category: "Promotion",
    duration: "60 min",
    price: "฿1,200",
    priceValue: 1200,
    description: "Warm herbal compresses on the neck and shoulders.",
    highlights: ["Warm herbal compress", "Neck and shoulders"],
    targetGuest: "Everyone / quick relief / neck & shoulder tension",
    bestBookingTime: "Anytime",
    notes: "Promotion",
    isPromotion: true,
    priceNote: "per person",
    image: specificImages[20] || treatmentImages["Promotion"],
  },
  {
    id: 21,
    name: "Double Recovery (Starter)",
    category: "Promotion",
    duration: "60 min",
    price: "฿2,100",
    priceValue: 2100,
    description:
      "Warm herbal compresses on the neck and shoulders for two guests side by side.",
    highlights: ["Warm herbal compress", "Neck and shoulders"],
    targetGuest: "Couples & friends / quick relief together",
    bestBookingTime: "Anytime",
    notes: "Promotion",
    isPromotion: true,
    isCouple: true,
    badge: "SAVE ฿300",
    priceNote: "for 2 people",
    image: specificImages[21] || treatmentImages["Promotion"],
  },
  {
    id: 22,
    name: "Recovery Classic",
    category: "Promotion",
    duration: "90 min",
    price: "฿1,700",
    priceValue: 1700,
    description:
      "Neck, shoulder and back massage with herbal compresses and an oil finish.",
    highlights: ["Warm herbal compress", "Neck and shoulders", "Oil finish"],
    targetGuest: "Everyone / deep relaxation / full upper-body relief",
    bestBookingTime: "Anytime",
    notes: "Promotion",
    isPromotion: true,
    priceNote: "per person",
    image: specificImages[22] || treatmentImages["Promotion"],
  },
  {
    id: 23,
    name: "Double Recovery (Classic)",
    category: "Promotion",
    duration: "90 min",
    price: "฿3,000",
    priceValue: 3000,
    description:
      "Neck, shoulder and back massage with herbal compresses and an oil finish for two guests side by side.",
    highlights: ["Warm herbal compress", "Neck and shoulders", "Oil finish"],
    targetGuest: "Couples & friends / deep relaxation together",
    bestBookingTime: "Anytime",
    notes: "Promotion",
    isPromotion: true,
    isCouple: true,
    badge: "SAVE ฿400",
    priceNote: "for 2 people",
    image: specificImages[23] || treatmentImages["Promotion"],
  },

  // ===== Travel Recovery (5 treatments) =====
  {
    id: 1,
    name: "Office Syndrome Relief",
    category: "Travel Recovery",
    duration: "60 / 90 / 120 min",
    price: "฿990 / ฿1,890 / ฿1,980",
    priceValue: 990,
    description:
      "Neck, shoulder and scalp massage with a warm eye compress. The 120-minute option adds deeper back work.",
    highlights: ["Shoulders", "Scalp massage", "Warm eye compress"],
    targetGuest: "Office workers / desk-bound / screen-tired / stress relief",
    bestBookingTime: "Night before checkout",
    notes: "",
    image: specificImages[1] || treatmentImages["Travel Recovery"],
  },
  {
    id: 2,
    name: "Posture Revival",
    category: "Travel Recovery",
    duration: "90 / 120 min",
    price: "฿1,800 / ฿1,980",
    priceValue: 1800,
    description:
      "A full-body session with extra time for the back, shoulders and hips, followed by assisted stretches.",
    highlights: ["Back", "Shoulders", "Assisted stretches"],
    targetGuest: "Office workers / desk-bound / screen-tired / stress relief",
    bestBookingTime: "Weekend",
    notes: "",
    image: specificImages[2] || treatmentImages["Travel Recovery"],
  },
  {
    id: 3,
    name: "Voyage Reset",
    category: "Travel Recovery",
    duration: "90 / 120 min",
    price: "฿1,980 / ฿2,070",
    priceValue: 1980,
    description:
      "A foot ritual and leg massage with a warm eye compress for a quiet pause after a long trip.",
    highlights: ["Foot ritual", "Leg massage", "Warm eye compress"],
    targetGuest: "Long-haul travelers / jet lag / body recalibration",
    bestBookingTime: "After check-in, before first night's sleep",
    notes: "",
    image: specificImages[3] || treatmentImages["Travel Recovery"],
  },
  {
    id: 4,
    name: "Wander Therapy",
    category: "Travel Recovery",
    duration: "90 / 120 min",
    price: "฿1,440 / ฿1,530",
    priceValue: 1440,
    description:
      "Massage and stretches for legs and feet after a day on foot in Phuket Town.",
    highlights: ["Legs", "Feet", "Stretching"],
    targetGuest:
      "Sightseers / heavy-walking travelers / leg and foot care / after long days",
    bestBookingTime: "Last night of the trip",
    notes: "",
    image: specificImages[4] || treatmentImages["Travel Recovery"],
  },
  {
    id: 5,
    name: "Active Body Repair",
    category: "Travel Recovery",
    duration: "90 / 120 min",
    price: "฿2,160 / ฿2,250",
    priceValue: 2160,
    description:
      "Warm oil, deeper pressure over the hips, thighs and calves, assisted stretches and a head massage.",
    highlights: ["Warm oil", "Deeper pressure", "Head massage"],
    targetGuest:
      "Athletes / fitness enthusiasts / deep muscle recovery / tension release",
    bestBookingTime: "After workout",
    notes: "",
    image: specificImages[5] || treatmentImages["Travel Recovery"],
  },

  // ===== Skin & Radiance (2 treatments) =====
  {
    id: 6,
    name: "Sunkiss Recovery",
    category: "Skin & Radiance",
    duration: "120 min",
    price: "฿2,790",
    priceValue: 2790,
    description:
      "A body scrub followed by a botanical oil massage, scalp work and a warm eye compress.",
    highlights: ["Body scrub", "Botanical oil", "Warm eye compress"],
    targetGuest: "Outdoor activity / post-sun recovery / hydration restore",
    bestBookingTime: "After outdoor activities",
    notes: "",
    image: specificImages[6] || treatmentImages["Skin & Radiance"],
  },
  {
    id: 7,
    name: "Royal Glow Ritual",
    category: "Skin & Radiance",
    duration: "150 min",
    price: "฿3,960",
    priceValue: 3960,
    description:
      "A 150-minute ritual pairing a body scrub and aromatherapy massage with a facial cleanse, mask and massage.",
    highlights: ["Body scrub", "Aromatherapy", "Facial"],
    targetGuest:
      "Accumulated fatigue / full body-and-mind reset / life-energy reset",
    bestBookingTime: "Special occasion / night before departure",
    notes: "Signature",
    isSignature: true,
    image: specificImages[7] || treatmentImages["Skin & Radiance"],
  },

  // ===== Couple & Special (3 treatments) =====
  {
    id: 8,
    name: "Silk Radiance Ritual",
    category: "Couple & Special",
    duration: "120 min",
    price: "฿4,990",
    priceValue: 4990,
    description:
      "Share the private Couple Suite for a body scrub, aromatic oil massage, scalp massage and warm eye compress.",
    highlights: ["Private Couple Suite", "Body scrub", "Aromatic oil"],
    targetGuest:
      "Couples and honeymooners / special occasions / private spa suite",
    bestBookingTime: "Special evening",
    notes: "Couple Suite required",
    isCouple: true,
    priceNote: "per couple",
    image: specificImages[8] || treatmentImages["Couple & Special"],
  },
  {
    id: 9,
    name: "Harmony Retreat",
    category: "Couple & Special",
    duration: "90 / 120 min",
    price: "฿3,960 / ฿4,140",
    priceValue: 3960,
    description:
      "A massage for two in the Couple Suite, with lower-body work and stretching after a day exploring Phuket.",
    highlights: ["Couple Suite", "Lower-body massage", "Stretching"],
    targetGuest:
      "Couples and honeymooners / special occasions / private spa suite",
    bestBookingTime: "Relaxed evening",
    notes: "Couple Suite required",
    isCouple: true,
    priceNote: "per couple",
    image: specificImages[9] || treatmentImages["Couple & Special"],
  },
  {
    id: 10,
    name: "Blossom Bridal",
    category: "Couple & Special",
    duration: "120 min",
    price: "฿3,200",
    priceValue: 3200,
    description:
      "An upper-body and scalp massage with a facial mask. Online bookings are per person. Contact the spa for arrangements for two.",
    highlights: ["Upper body", "Scalp massage", "Face mask"],
    targetGuest: "Brides / brides-to-be / pre-event skin prep",
    bestBookingTime: "Night before the event",
    notes: "Couple Suite available",
    priceNote: "per person",
    image: specificImages[10] || treatmentImages["Couple & Special"],
  },

  // ===== Facial Treatments (2 treatments) =====
  {
    id: 11,
    name: "Sunkiss Facial",
    category: "Facial Treatments",
    duration: "30 / 60 min",
    price: "฿690 / ฿1,490",
    priceValue: 690,
    description:
      "A cool compress, herbal aloe mask and moisturiser in a 30 or 60-minute facial.",
    highlights: ["Cool compress", "Aloe mask", "Moisturiser"],
    targetGuest: "Outdoor activity / post-sun recovery / hydration restore",
    bestBookingTime: "After outdoor activities",
    notes: "",
    image: specificImages[11] || treatmentImages["Facial Treatments"],
  },
  {
    id: 12,
    name: "Royal Signature Facial",
    category: "Facial Treatments",
    duration: "30 / 60 min",
    price: "฿690 / ฿1,490",
    priceValue: 690,
    description:
      "Discuss your preferences before a facial massage with a focus on cleansing, radiance or hydration.",
    highlights: ["Skin consultation", "Facial massage", "Choice of focus"],
    targetGuest: "Everyone / deep relaxation / mind-body balance",
    bestBookingTime: "Anytime",
    notes: "",
    image: specificImages[12] || treatmentImages["Facial Treatments"],
  },

  // ===== Classic Thai Heritage (3 treatments) =====
  {
    id: 13,
    name: "Royal Thai Balance",
    category: "Classic Thai Heritage",
    duration: "60 / 90 min",
    price: "฿900 / ฿1,350",
    priceValue: 900,
    description:
      "Traditional Thai massage combines rhythmic pressure with assisted full-body stretches. Choose 60 or 90 minutes.",
    highlights: ["Thai massage", "Pressure points", "Assisted stretching"],
    targetGuest: "Everyone / deep relaxation / mind-body balance",
    bestBookingTime: "Anytime",
    notes: "",
    image: specificImages[13] || treatmentImages["Classic Thai Heritage"],
  },
  {
    id: 14,
    name: "Aroma Relaxation Massage",
    category: "Classic Thai Heritage",
    duration: "60 / 90 min",
    price: "฿1,100 / ฿1,980",
    priceValue: 1100,
    description:
      "Gentle full-body massage with aromatic essential oils. A slower alternative to the assisted stretches of Thai massage.",
    highlights: ["Aromatherapy", "Essential oils", "Gentle pressure"],
    targetGuest: "Everyone / deep relaxation / mind-body balance",
    bestBookingTime: "Anytime",
    notes: "",
    image: specificImages[14] || treatmentImages["Classic Thai Heritage"],
  },
  {
    id: 15,
    name: "Thai Herbal Compress Therapy",
    category: "Classic Thai Heritage",
    duration: "60 / 90 min",
    price: "฿1,440 / ฿1,890",
    priceValue: 1440,
    description:
      "Thai massage alternates with the warmth of herbal compresses. Tell your therapist how much heat and pressure you prefer.",
    highlights: ["Thai massage", "Herbal compress", "Warmth"],
    targetGuest: "Everyone / deep relaxation / mind-body balance",
    bestBookingTime: "Anytime",
    notes: "",
    image: specificImages[15] || treatmentImages["Classic Thai Heritage"],
  },
];

// ===== Top-Up / Add-On (4 add-ons, all 15 minutes) =====
export const addOns: AddOn[] = [
  {
    id: 16,
    name: "Foot Boost",
    duration: "15 min",
    price: 350,
    description:
      "Reflexology pressure-point technique stimulating key points to balance internal organs, awakening freshness and restoring balance.",
    techniques: [
      "Reflexology Pressure-point Technique",
      "Internal Organ Balancing",
      "Freshness Awakening",
    ],
    pairsWith: "All foot / leg treatments",
    image: specificImages[16] || treatmentImages["Top-Up / Add-On"],
  },
  {
    id: 17,
    name: "Head Reset",
    duration: "15 min",
    price: 320,
    description:
      "Releases accumulated tension with massage focused on the occipital region and neck, easing mental fatigue and resetting the mind.",
    techniques: [
      "Occipital Region Massage",
      "Neck Tension Release",
      "Mental Fatigue Relief",
      "Mind Reset",
    ],
    pairsWith: "Office Syndrome Relief / Voyage Reset / facial treatments",
    image: specificImages[17] || treatmentImages["Top-Up / Add-On"],
  },
  {
    id: 18,
    name: "Thai Herbal Compress",
    duration: "15 min",
    price: 390,
    description:
      "Elevates treatment with heat from fresh herbal compresses applied to tight muscle points, relieving pain and deepening relaxation.",
    techniques: [
      "Fresh Herbal Compress Heat Therapy",
      "Tight Muscle Point Application",
      "Pain Relief",
      "Deep Relaxation Enhancement",
    ],
    pairsWith: "All massage treatments",
    image: specificImages[18] || treatmentImages["Top-Up / Add-On"],
  },
  {
    id: 19,
    name: "Screen Relief Treatment",
    duration: "15 min",
    price: 350,
    description:
      "Eye and brain recovery from screen use. Warm eye compress combined with temple and scalp massage to ease eye strain and release accumulated stress.",
    techniques: [
      "Warm Eye Compress",
      "Temple Massage",
      "Scalp Massage",
      "Eye Strain Relief",
      "Stress Release",
    ],
    pairsWith: "Office Syndrome Relief / facial treatments",
    image: specificImages[19] || treatmentImages["Top-Up / Add-On"],
  },
];

export const getTreatmentById = (id: number): Treatment | undefined => {
  return treatments.find((t) => t.id === id);
};

export const getTreatmentsByCategory = (category: Category): Treatment[] => {
  return treatments.filter((t) => t.category === category);
};

export const getSignatureTreatments = (): Treatment[] => {
  return treatments.filter((t) => t.isSignature);
};

export const getAddOns = (): AddOn[] => {
  return addOns;
};

export const getAllTreatmentsWithAddOns = (): (Treatment | AddOn)[] => {
  return [...treatments, ...addOns];
};

export function durationOptions(t: Treatment) {
  const prices = t.price.split(" / ").map((p) => Number(p.replace(/\D/g, "")));
  return t.duration
    .split(" / ")
    .map((duration, i) => ({
      duration,
      minutes: parseInt(duration),
      price: prices[i],
    }));
}
