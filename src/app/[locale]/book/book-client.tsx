"use client";

import Image from "next/image";
import Appointment from "@/components/Appointment";
import CountryPhoneSelector from "@/components/CountryPhoneSelector";
import { durationOptions as parseDurationOptions } from "@/lib/spa-data";
import { useLocale, useTranslations } from "next-intl";
import { useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  treatments,
  getTreatmentById,
  categories,
  type Treatment,
} from "@/lib/spa-data";
import {
  LoaderCircle,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  ChevronRight,
  Check,
  CreditCard,
  Sparkles,
  Search,
  Plus,
  Trash2,
  Users,
  ShoppingBag,
  X,
} from "lucide-react";
import { format } from "date-fns";

type BookingStep = "treatment" | "details" | "confirmation";

interface GuestBooking {
  id: string;
  guestName: string;
  treatment: Treatment | null;
  selectedDuration: string;
  selectedPrice: number;
}

interface BookingData {
  guests: GuestBooking[];
  date: string;
  time: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  isHotelGuest: boolean;
}

function hasDurationOptions(treatment: Treatment): boolean {
  return treatment.duration.includes("/");
}

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const treatmentId = searchParams.get("treatment");

  const locale = useLocale();
  const th = locale === "th",
    tr = useTranslations(),
    minutes = Number(searchParams.get("minutes"));
  const displayName = (item: Treatment | null) =>
    item ? (th ? tr("treatmentNames." + item.id) : item.name) : "";
  const displayDuration = (duration: string) =>
    duration ? parseInt(duration) + (th ? " นาที" : " min") : "";

  const initial = getTreatmentById(Number(treatmentId));
  const option = initial
    ? parseDurationOptions(initial).find(
        (o) => !hasDurationOptions(initial) || o.minutes === minutes,
      )
    : undefined;
  const [currentStep, setCurrentStep] = useState<BookingStep>("treatment");
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeGuestId, setActiveGuestId] = useState<string>("guest-1");
  const [showCart, setShowCart] = useState(!!option);
  const [durationModal, setDurationModal] = useState<{
    treatment: Treatment;
    guestId: string;
  } | null>(
    initial && !option ? { treatment: initial, guestId: "guest-1" } : null,
  );
  const [paymentError, setPaymentError] = useState<string>("");
  const [paymentForm, setPaymentForm] = useState<{
    url: string;
    data: Record<string, string>;
  } | null>(null);
  const paymentFormRef = useRef<HTMLFormElement>(null);

  const [bookingData, setBookingData] = useState<BookingData>({
    guests: [
      {
        id: "guest-1",
        guestName: th ? "ผู้รับบริการ 1" : "Guest 1",
        treatment: option && initial ? initial : null,
        selectedDuration: option?.duration || "",
        selectedPrice: option?.price || 0,
      },
    ],
    date: "",
    time: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
    isHotelGuest: false,
  });

  const steps: { id: BookingStep; label: string }[] = [
    { id: "treatment", label: th ? "บริการและเวลา" : "Treatments & Time" },
    { id: "details", label: th ? "ข้อมูลและชำระเงิน" : "Details & Payment" },
    { id: "confirmation", label: th ? "ยืนยัน" : "Confirmed" },
  ];

  const addGuest = () => {
    const newGuestId = `guest-${bookingData.guests.length + 1}`;
    setBookingData((prev) => ({
      ...prev,
      guests: [
        ...prev.guests,
        {
          id: newGuestId,
          guestName: `${th ? "ผู้รับบริการ" : "Guest"} ${prev.guests.length + 1}`,
          treatment: null,
          selectedDuration: "",
          selectedPrice: 0,
        },
      ],
    }));
    setActiveGuestId(newGuestId);
  };

  const removeGuest = (guestId: string) => {
    if (bookingData.guests.length <= 1) return;
    setBookingData((prev) => ({
      ...prev,
      guests: prev.guests.filter((g) => g.id !== guestId),
    }));
    if (activeGuestId === guestId) {
      setActiveGuestId(bookingData.guests[0].id);
    }
  };

  const updateGuestName = (guestId: string, name: string) => {
    setBookingData((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.id === guestId ? { ...g, guestName: name } : g,
      ),
    }));
  };

  const handleTreatmentSelect = (treatment: Treatment) => {
    if (hasDurationOptions(treatment)) {
      setDurationModal({ treatment, guestId: activeGuestId });
    } else {
      setBookingData((prev) => ({
        ...prev,
        guests: prev.guests.map((g) =>
          g.id === activeGuestId
            ? {
                ...g,
                treatment,
                selectedDuration: treatment.duration,
                selectedPrice: treatment.priceValue,
              }
            : g,
        ),
      }));
      setShowCart(true);
    }
  };

  const handleDurationSelect = (duration: string, price: number) => {
    if (!durationModal) return;

    setBookingData((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.id === durationModal.guestId
          ? {
              ...g,
              treatment: durationModal.treatment,
              selectedDuration: duration,
              selectedPrice: price,
            }
          : g,
      ),
    }));
    setShowCart(true);
    setDurationModal(null);
  };

  const removeTreatmentFromGuest = (guestId: string) => {
    setBookingData((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.id === guestId
          ? { ...g, treatment: null, selectedDuration: "", selectedPrice: 0 }
          : g,
      ),
    }));
  };

  const guestsWithTreatments = bookingData.guests.filter(
    (g) => g.treatment !== null,
  );
  const canProceedToDetails =
    guestsWithTreatments.length > 0 && bookingData.date && bookingData.time;

  const handleProceedToDetails = () => {
    if (canProceedToDetails) {
      setCurrentStep("details");
    }
  };

  const calculateSubtotal = () => {
    return bookingData.guests.reduce((total, guest) => {
      return total + (guest.selectedPrice || 0);
    }, 0);
  };

  const calculateDiscount = () => {
    if (bookingData.isHotelGuest) {
      return calculateSubtotal() * 0.1;
    }
    return 0;
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount();
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !bookingData.date ||
      !bookingData.time ||
      !bookingData.firstName ||
      !bookingData.email ||
      !bookingData.phone
    ) {
      return;
    }

    setIsProcessing(true);
    setPaymentError("");

    try {
      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: calculateTotal(),
          locale,
          treatments: bookingData.guests
            .filter((g) => g.treatment)
            .map((g) => ({
              guestName: g.guestName,
              treatmentId: g.treatment?.id,
              treatmentName: g.treatment?.name,
              duration: g.selectedDuration,
              price: g.selectedPrice,
            })),
          date: bookingData.date,
          time: bookingData.time,
          customer: {
            firstName: bookingData.firstName,
            lastName: bookingData.lastName,
            email: bookingData.email,
            phone: bookingData.phone,
          },
          notes: bookingData.notes,
          isHotelGuest: bookingData.isHotelGuest,
          discount: calculateDiscount(),
        }),
      });

      const data = await response.json();

      if (data.success && data.paymentUrl) {
        if (data.formData) {
          // Pay Solutions uses its hosted checkout through a POST form.
          setPaymentForm({ url: data.paymentUrl, data: data.formData });
          setTimeout(() => {
            paymentFormRef.current?.submit();
          }, 100);
        } else {
          // Hosted checkout redirect.
          setPaymentForm({ url: data.paymentUrl, data: {} });
          window.location.href = data.paymentUrl;
        }
      } else {
        setPaymentError(
          data.error || "Failed to initiate payment. Please try again.",
        );
        setIsProcessing(false);
      }
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentError("Failed to initiate payment. Please try again.");
      setIsProcessing(false);
    }
  };

  const getStepIndex = (step: BookingStep) =>
    steps.findIndex((s) => s.id === step);
  const activeGuest = bookingData.guests.find((g) => g.id === activeGuestId);

  return (
    <>
      <Header />
      <main className="spa-booking min-h-screen bg-background">
        <section className="pt-32 pb-8 bg-charcoal">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="font-body text-gold text-sm tracking-[0.3em] mb-4">
              {th ? "รอยัล เวลเนส สปา" : "Royal Wellness Spa Phuket"}
            </p>
            <h1 className="font-display text-4xl md:text-5xl text-white mb-6">
              {th
                ? "จองคิวนวดและสปาในเมืองภูเก็ต"
                : "Book a spa appointment in Phuket Town"}
            </h1>
          </div>
        </section>

        {/* Progress Steps */}
        <section className="py-6 bg-white border-b sticky top-0 z-30">
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center justify-center gap-4 md:gap-8">
              {steps.map((step, idx) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-body text-sm transition-all ${
                        getStepIndex(currentStep) >= idx
                          ? "bg-gold text-white"
                          : "bg-cream text-charcoal/50"
                      }`}
                    >
                      {getStepIndex(currentStep) > idx ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span
                      className={`ml-3 font-body text-sm hidden md:block ${
                        getStepIndex(currentStep) >= idx
                          ? "text-charcoal"
                          : "text-charcoal/50"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <ChevronRight className="w-5 h-5 mx-4 text-charcoal/30" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8">
          <div
            className={`mx-auto px-6 ${currentStep === "treatment" ? "max-w-7xl" : "max-w-5xl"}`}
          >
            {/* STEP 1: Treatment & Time Selection */}
            {currentStep === "treatment" && (
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-center mb-8">
                    <h2 className="font-display text-3xl text-charcoal mb-2">
                      {th ? "เลือกบริการ" : "Select Treatments"}
                    </h2>
                    <p className="font-body text-charcoal/60 text-sm">
                      {th
                        ? "เลือกบริการสำหรับแต่ละคน"
                        : "Add treatments for each guest in your party"}
                    </p>
                  </div>

                  {/* Guest Selection Cards */}
                  <div className="bg-white rounded-xl shadow-md p-5 mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-body text-sm font-medium text-charcoal flex items-center gap-2">
                        <Users className="w-4 h-4 text-gold" />
                        {th ? "ผู้เข้ารับบริการ" : "Who is visiting?"}
                      </h3>
                      <button
                        onClick={addGuest}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-gold text-white font-body text-sm font-medium hover:bg-gold-dark shadow-md hover:shadow-lg transition-all hover:scale-105"
                      >
                        <Plus className="w-4 h-4" />
                        {th ? "เพิ่มผู้เข้ารับบริการ" : "Add Guest"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {bookingData.guests.map((guest, index) => {
                        const isActive = activeGuestId === guest.id;
                        const hasSelection = guest.treatment !== null;

                        return (
                          <div
                            key={guest.id}
                            onClick={() => setActiveGuestId(guest.id)}
                            className={`relative p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                              isActive
                                ? "bg-gradient-to-br from-gold to-gold-dark text-white shadow-lg scale-[1.02]"
                                : hasSelection
                                  ? "bg-green-50 border-2 border-green-200 hover:border-green-300"
                                  : "bg-cream/50 border-2 border-transparent hover:border-gold/30 hover:bg-cream"
                            }`}
                          >
                            {/* Status indicator */}
                            {hasSelection && !isActive && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}

                            {/* Guest number badge */}
                            <div
                              className={`absolute -top-2 -left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-md ${
                                isActive
                                  ? "bg-black text-white"
                                  : "bg-charcoal text-white"
                              }`}
                            >
                              {index + 1}
                            </div>

                            <div className="pt-2">
                              {/* Editable name */}
                              <input
                                type="text"
                                value={guest.guestName}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  updateGuestName(guest.id, e.target.value);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className={`font-display text-lg font-semibold bg-transparent border-b border-transparent w-full outline-none ${
                                  isActive
                                    ? "text-white placeholder-white/70 hover:border-white/50 focus:border-white"
                                    : "text-charcoal placeholder-charcoal/50 hover:border-gold/50 focus:border-gold"
                                }`}
                                placeholder={th ? "ชื่อ" : "Enter name"}
                              />

                              {/* Treatment status */}
                              <div
                                className={`mt-2 text-xs font-body ${
                                  isActive
                                    ? "text-white/80"
                                    : hasSelection
                                      ? "text-green-600"
                                      : "text-charcoal/50"
                                }`}
                              >
                                {hasSelection ? (
                                  <div className="flex flex-col gap-0.5">
                                    <span className="flex items-center gap-1">
                                      <Sparkles className="w-3 h-3" />
                                      {displayName(guest.treatment)}
                                    </span>
                                    <span
                                      className={`text-[10px] ${isActive ? "text-white/60" : "text-charcoal/40"}`}
                                    >
                                      {displayDuration(guest.selectedDuration)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {th
                                      ? "เลือกบริการด้านล่าง"
                                      : "Select a treatment below"}
                                  </span>
                                )}
                              </div>

                              {/* Price if selected */}
                              {hasSelection && (
                                <div
                                  className={`mt-2 font-display text-lg ${
                                    isActive ? "text-white" : "text-gold"
                                  }`}
                                >
                                  ฿{guest.selectedPrice.toLocaleString()}
                                </div>
                              )}
                            </div>

                            {/* Remove button */}
                            {bookingData.guests.length > 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeGuest(guest.id);
                                }}
                                className={`absolute bottom-3 right-3 p-1.5 rounded-full transition-colors ${
                                  isActive
                                    ? "text-white/70 hover:text-white hover:bg-white/20"
                                    : "text-charcoal/30 hover:text-red-500 hover:bg-red-50"
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Selecting for indicator */}
                    {activeGuest && (
                      <div className="mt-4 pt-4 border-t border-cream flex items-center gap-2">
                        <div className="w-2 h-2 bg-gold rounded-full animate-pulse" />
                        <span className="font-body text-sm text-charcoal/70">
                          {th
                            ? "เลือกบริการสำหรับ"
                            : "Now selecting treatment for"}{" "}
                          <strong className="text-gold">
                            {activeGuest.guestName}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Search and Filter */}
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal/40" />
                      <input
                        type="text"
                        placeholder={th ? "ค้นหาบริการ" : "Search treatments..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-cream rounded-full font-body text-sm focus:border-gold transition-colors"
                      />
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex flex-wrap gap-2 pb-4 mb-6">
                    <button
                      onClick={() => setSelectedCategory("all")}
                      className={`px-4 py-2 rounded-full font-body text-xs whitespace-nowrap transition-all ${
                        selectedCategory === "all"
                          ? "bg-charcoal text-white"
                          : "bg-cream text-charcoal hover:bg-charcoal/10"
                      }`}
                    >
                      {th ? "ทั้งหมด" : "All"}
                    </button>
                    {categories
                      .filter((c) => c !== "Top-Up / Add-On")
                      .map((cat) => (
                        <button
                          key={
                            th
                              ? tr(
                                  "categories." +
                                    [
                                      "promotion",
                                      "travelRecovery",
                                      "skinRadiance",
                                      "coupleSpecial",
                                      "facialTreatments",
                                      "classicThaiHeritage",
                                    ][categories.indexOf(cat)],
                                )
                              : cat
                          }
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-4 py-2 rounded-full font-body text-xs whitespace-nowrap transition-all ${
                            selectedCategory === cat
                              ? "bg-charcoal text-white"
                              : "bg-cream text-charcoal hover:bg-charcoal/10"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                  </div>

                  {/* Treatment Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {treatments
                      .filter((t) => {
                        const matchesSearch =
                          displayName(t).includes(searchQuery) ||
                          t.name
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          t.description
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase());
                        const matchesCategory =
                          selectedCategory === "all" ||
                          t.category === selectedCategory;
                        return matchesSearch && matchesCategory;
                      })
                      .map((treatment) => {
                        const isSignature = treatment.notes
                          .toLowerCase()
                          .includes("signature");
                        const isSelectedForActiveGuest =
                          activeGuest?.treatment?.id === treatment.id;

                        return (
                          <button
                            key={treatment.id}
                            onClick={() => handleTreatmentSelect(treatment)}
                            className={`group text-left bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border-2 ${
                              isSelectedForActiveGuest
                                ? "border-gold ring-2 ring-gold/20"
                                : "border-transparent hover:border-gold/50"
                            }`}
                          >
                            {/* Image */}
                            <div className="relative h-40 overflow-hidden">
                              <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                                style={{
                                  backgroundImage: `url('${treatment.image}')`,
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />

                              {isSelectedForActiveGuest && (
                                <div className="absolute inset-0 bg-gold/20 flex items-center justify-center">
                                  <div className="bg-gold text-white rounded-full p-3">
                                    <Check className="w-6 h-6" />
                                  </div>
                                </div>
                              )}

                              <div className="absolute top-3 left-3">
                                <span className="bg-white/90 backdrop-blur-sm text-charcoal font-body text-[10px] px-2 py-1 rounded-full">
                                  {treatment.category}
                                </span>
                              </div>

                              {isSignature && (
                                <div className="absolute top-3 right-3">
                                  <span className="bg-gold text-white font-body text-[10px] px-2 py-1 rounded-full flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" />
                                  </span>
                                </div>
                              )}

                              {treatment.badge && (
                                <div className="absolute top-3 right-3">
                                  <span className="bg-red-500 text-white font-body text-[10px] font-medium px-2 py-1 rounded-full shadow-md">
                                    {treatment.badge}
                                  </span>
                                </div>
                              )}

                              <div className="absolute bottom-3 right-3">
                                <span className="bg-gold text-white font-display text-lg px-3 py-1 rounded-sm">
                                  {treatment.price.split(" /")[0]}
                                </span>
                              </div>
                            </div>

                            <div className="p-4">
                              <h3 className="font-display text-lg text-charcoal mb-1 group-hover:text-gold transition-colors">
                                {displayName(treatment)}
                              </h3>

                              <div className="flex items-center gap-2 text-charcoal/50 mb-2">
                                <Clock className="w-3 h-3" />
                                <span className="font-body text-xs">
                                  {locale === "th" ? treatment.duration.replace("min", "นาที") : treatment.duration}
                                </span>
                                {hasDurationOptions(treatment) && (
                                  <span className="ml-auto bg-gold/10 text-gold text-[10px] font-body px-2 py-0.5 rounded-full">
                                    {th ? "เลือกเวลาได้" : "Multiple options"}
                                  </span>
                                )}
                                {treatment.priceNote && (
                                  <span className="ml-auto bg-charcoal/5 text-charcoal/60 text-[10px] font-body px-2 py-0.5 rounded-full">
                                    {th
                                      ? tr(
                                          treatment.isCouple
                                            ? "common.perCouple"
                                            : "common.perPerson",
                                        )
                                      : treatment.priceNote}
                                  </span>
                                )}
                              </div>

                              <p className="font-body text-xs text-charcoal/60">
                                {th
                                  ? tr("treatmentDescriptions." + treatment.id)
                                  : treatment.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Cart Sidebar with Date/Time */}
                <div
                  id="appointment"
                  className={`scroll-mt-40 lg:w-96 lg:flex-shrink-0 ${showCart || guestsWithTreatments.length > 0 ? "block" : "hidden lg:block"}`}
                >
                  <div className="bg-white rounded-lg shadow-lg p-6 sticky top-32">
                    <div className="flex items-center gap-2 mb-6">
                      <ShoppingBag className="w-5 h-5 text-gold" />
                      <h3 className="font-display text-xl text-charcoal">
                        {th ? "รายการจอง" : "Your Booking"}
                      </h3>
                    </div>

                    {guestsWithTreatments.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 text-charcoal/20 mx-auto mb-3" />
                        <p className="font-body text-sm text-charcoal/50">
                          {th
                            ? "เลือกบริการที่ต้องการ"
                            : "Select treatments for your guests"}
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Selected Treatments */}
                        <div className="space-y-3 mb-6">
                          {guestsWithTreatments.map((guest) => (
                            <div
                              key={guest.id}
                              className="bg-cream/50 rounded-lg p-3"
                            >
                              <div className="flex items-start justify-between mb-1">
                                <div>
                                  <p className="font-body text-xs text-gold">
                                    {guest.guestName}
                                  </p>
                                  <p className="font-display text-sm text-charcoal">
                                    {displayName(guest.treatment)}
                                  </p>
                                </div>
                                <button
                                  onClick={() =>
                                    removeTreatmentFromGuest(guest.id)
                                  }
                                  className="p-1 text-charcoal/40 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="font-body text-xs text-charcoal/50">
                                  {displayDuration(guest.selectedDuration)}
                                </span>
                                <span className="font-display text-base text-gold">
                                  ฿{guest.selectedPrice.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Subtotal */}
                        <div className="border-t border-cream pt-4 mb-6">
                          <div className="flex justify-between">
                            <span className="font-body text-sm text-charcoal/70">
                              {th ? "ยอดรวม" : "Subtotal"}
                            </span>
                            <span className="font-display text-lg text-charcoal">
                              ฿{calculateSubtotal().toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <Appointment
                          th={th}
                          date={bookingData.date}
                          time={bookingData.time}
                          update={(data) =>
                            setBookingData((prev) => ({ ...prev, ...data }))
                          }
                        />
                        {/* Selected Date/Time Summary */}
                        {bookingData.date && bookingData.time && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-6">
                            <div className="flex items-center gap-2 text-green-700">
                              <Check className="w-4 h-4" />
                              <span className="font-body text-sm">
                                {format(
                                  new Date(bookingData.date + "T12:00:00"),
                                  "EEE, MMM d",
                                )}{" "}
                                at {bookingData.time}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Continue Button */}
                        <button
                          onClick={handleProceedToDetails}
                          disabled={!canProceedToDetails}
                          className="w-full bg-gold hover:bg-gold-dark disabled:bg-charcoal/20 disabled:cursor-not-allowed text-white font-body text-sm py-4 rounded-full transition-colors flex items-center justify-center gap-2"
                        >
                          {!bookingData.date || !bookingData.time ? (
                            th ? (
                              "เลือกวันและเวลา"
                            ) : (
                              "Select date & time"
                            )
                          ) : (
                            <>
                              {th ? "ไปยังหน้าชำระเงิน" : "Continue to Payment"}
                              <ChevronRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Mobile Cart Button */}
                {guestsWithTreatments.length > 0 && (
                  <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 lg:hidden z-40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-body text-sm text-charcoal/70">
                        {guestsWithTreatments.length} treatment
                        {guestsWithTreatments.length > 1 ? "s" : ""}
                      </span>
                      <span className="font-display text-lg text-gold">
                        ฿{calculateSubtotal().toLocaleString()}
                      </span>
                    </div>
                    {bookingData.date && bookingData.time ? (
                      <button
                        onClick={handleProceedToDetails}
                        className="w-full bg-gold hover:bg-gold-dark text-white font-body text-sm py-4 rounded-full transition-colors flex items-center justify-center gap-2"
                      >
                        {th ? "ดำเนินการต่อ" : "Continue •"}{" "}
                        {format(
                          new Date(bookingData.date + "T12:00:00"),
                          "MMM d",
                        )}{" "}
                        at {bookingData.time}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <a
                        href="#appointment"
                        className="block text-center bg-gold text-white rounded-full p-3"
                      >
                        {th ? "เลือกวันและเวลา" : "Choose date and time"}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Details & Payment */}
            {currentStep === "details" && (
              <form onSubmit={handlePayment}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column - Forms */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Appointment Summary */}
                    <div className="bg-gold/5 border border-gold/20 rounded-lg p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="font-display text-xl text-charcoal">
                              {format(
                                new Date(bookingData.date + "T12:00:00"),
                                "EEEE, MMMM d, yyyy",
                              )}
                            </p>
                            <p className="font-body text-sm text-gold">
                              {bookingData.time} • {guestsWithTreatments.length}{" "}
                              treatment
                              {guestsWithTreatments.length > 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCurrentStep("treatment")}
                          className="text-sm text-gold hover:text-gold-dark font-body"
                        >
                          Change
                        </button>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                      <h3 className="font-display text-2xl text-charcoal mb-6 flex items-center gap-2">
                        <User className="w-6 h-6 text-gold" />
                        {th ? "ข้อมูลติดต่อ" : "Contact Information"}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-body text-sm text-charcoal/70 mb-2">
                            {th ? "ชื่อ *" : "First Name *"}
                          </label>
                          <input
                            type="text"
                            required
                            value={bookingData.firstName}
                            onChange={(e) =>
                              setBookingData((prev) => ({
                                ...prev,
                                firstName: e.target.value,
                              }))
                            }
                            className="w-full p-3 border border-cream rounded-lg font-body text-sm focus:border-gold transition-colors"
                            placeholder="John"
                          />
                        </div>
                        <div>
                          <label className="block font-body text-sm text-charcoal/70 mb-2">
                            {th ? "นามสกุล *" : "Last Name *"}
                          </label>
                          <input
                            type="text"
                            required
                            value={bookingData.lastName}
                            onChange={(e) =>
                              setBookingData((prev) => ({
                                ...prev,
                                lastName: e.target.value,
                              }))
                            }
                            className="w-full p-3 border border-cream rounded-lg font-body text-sm focus:border-gold transition-colors"
                            placeholder="Doe"
                          />
                        </div>
                        <div>
                          <label className="block font-body text-sm text-charcoal/70 mb-2">
                            <Mail className="w-4 h-4 inline mr-1" />
                            {th ? "อีเมล *" : "Email *"}
                          </label>
                          <input
                            type="email"
                            required
                            value={bookingData.email}
                            onChange={(e) =>
                              setBookingData((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                            className="w-full p-3 border border-cream rounded-lg font-body text-sm focus:border-gold transition-colors"
                            placeholder="john@example.com"
                          />
                        </div>
                        <div>
                          <label className="block font-body text-sm text-charcoal/70 mb-2">
                            <Phone className="w-4 h-4 inline mr-1" />
                            {th ? "โทรศัพท์ *" : "Phone *"}
                          </label>
                          <CountryPhoneSelector
                            required
                            name="phone"
                            defaultValue={bookingData.phone}
                            onChange={(phone) =>
                              setBookingData((prev) => ({ ...prev, phone }))
                            }
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block font-body text-sm text-charcoal/70 mb-2">
                            {th
                              ? "คำขอเพิ่มเติม (ถ้ามี)"
                              : "Special Requests (Optional)"}
                          </label>
                          <textarea
                            value={bookingData.notes}
                            onChange={(e) =>
                              setBookingData((prev) => ({
                                ...prev,
                                notes: e.target.value,
                              }))
                            }
                            className="w-full p-3 border border-cream rounded-lg font-body text-sm h-24 resize-none focus:border-gold transition-colors"
                            placeholder="Any allergies, preferences, or special requests..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Hotel Guest Discount */}
                    <div className="bg-gradient-to-r from-gold/10 to-gold/5 rounded-lg p-6 border border-gold/20">
                      <label className="flex items-start gap-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={bookingData.isHotelGuest}
                          onChange={(e) =>
                            setBookingData((prev) => ({
                              ...prev,
                              isHotelGuest: e.target.checked,
                            }))
                          }
                          className="w-5 h-5 mt-1 rounded border-gold text-gold focus:ring-gold"
                        />
                        <div>
                          <p className="font-display text-lg text-charcoal">
                            {th
                              ? "ผู้เข้าพักโรงแรมรอยัล ภูเก็ต ซิตี้"
                              : "Royal Phuket City Hotel Guest"}
                          </p>
                          <p className="font-body text-sm text-charcoal/60">
                            {th
                              ? "เลือกรับส่วนลด 10% แล้วแสดงคีย์การ์ดหรือใบยืนยันการเข้าพักเมื่อถึงสปา"
                              : "Check this box to receive 10% off your booking. Please present your room key or booking confirmation at the spa."}
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Right Column - Summary */}
                  <div>
                    <div className="bg-white rounded-lg shadow-md p-6 sticky top-32">
                      <h3 className="font-display text-xl text-charcoal mb-6">
                        {th ? "สรุปรายการจอง" : "Booking Summary"}
                      </h3>

                      {/* Treatments List */}
                      <div className="space-y-3 mb-6 pb-6 border-b border-cream">
                        {guestsWithTreatments.map((guest) => (
                          <div key={guest.id} className="flex justify-between">
                            <div>
                              <p className="font-body text-xs text-gold">
                                {guest.guestName}
                              </p>
                              <p className="font-body text-sm text-charcoal">
                                {displayName(guest.treatment)}
                              </p>
                              <p className="font-body text-xs text-charcoal/50">
                                {displayDuration(guest.selectedDuration)}
                              </p>
                            </div>
                            <span className="font-body text-sm text-charcoal">
                              ฿{guest.selectedPrice.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Date & Time */}
                      <div className="mb-6 pb-6 border-b border-cream">
                        <div className="flex items-center gap-2 text-charcoal/70 mb-2">
                          <Calendar className="w-4 h-4" />
                          <span className="font-body text-sm">
                            {format(
                              new Date(bookingData.date + "T12:00:00"),
                              "EEEE, MMMM d, yyyy",
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-charcoal/70">
                          <Clock className="w-4 h-4" />
                          <span className="font-body text-sm">
                            {bookingData.time}
                          </span>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between">
                          <span className="font-body text-sm text-charcoal/70">
                            Subtotal
                          </span>
                          <span className="font-body text-sm text-charcoal">
                            ฿{calculateSubtotal().toLocaleString()}
                          </span>
                        </div>
                        {bookingData.isHotelGuest && (
                          <div className="flex justify-between text-green-600">
                            <span className="font-body text-sm">
                              {th
                                ? "ส่วนลดผู้เข้าพักโรงแรม (10%)"
                                : "Hotel Guest Discount (10%)"}
                            </span>
                            <span className="font-body text-sm">
                              -฿{calculateDiscount().toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-cream">
                          <span className="font-display text-xl text-charcoal">
                            {th ? "รวมทั้งสิ้น" : "Total"}
                          </span>
                          <span className="font-display text-2xl text-gold">
                            ฿{calculateTotal().toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div className="bg-cream/50 rounded-lg p-4 mb-6">
                        <div className="flex items-center gap-2 mb-2">
                          <CreditCard className="w-5 h-5 text-gold" />
                          <span className="font-body text-sm font-medium text-charcoal">
                            {th ? "ชำระเงิน" : "Secure Payment"}
                          </span>
                        </div>
                        <p className="font-body text-xs text-charcoal/60">
                          {th
                            ? "ตรวจสอบยอดและเลือกวิธีชำระเงินบนหน้า Pay Solutions"
                            : "Review your total and choose a payment method on Pay Solutions."}
                        </p>
                      </div>

                      {/* Payment Error */}
                      {paymentError && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm font-body">
                          {paymentError}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="space-y-3">
                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="w-full bg-gold hover:bg-gold-dark disabled:bg-charcoal/30 disabled:cursor-not-allowed text-white font-body text-sm py-4 rounded-full transition-colors flex items-center justify-center gap-2"
                        >
                          {isProcessing ? (
                            <>
                              <LoaderCircle
                                className="animate-spin"
                                aria-hidden
                              />
                              {th ? "กำลังดำเนินการ" : "Processing..."}
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4" />
                              {th ? "ชำระ ฿" : "Pay ฿"}
                              {calculateTotal().toLocaleString()}
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentStep("treatment")}
                          className="w-full text-charcoal/60 hover:text-charcoal font-body text-sm py-2 transition-colors"
                        >
                          ← Back to Treatments
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* STEP 3: Confirmation */}
            {currentStep === "confirmation" && (
              <div className="max-w-xl mx-auto text-center py-12">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-12 h-12 text-green-600" />
                </div>
                <h2 className="font-display text-3xl text-charcoal mb-4">
                  Booking Confirmed!
                </h2>
                <p className="font-body text-charcoal/70 mb-8">
                  Thank you for your booking. A confirmation email has been sent
                  to <strong>{bookingData.email}</strong>.
                </p>

                <div className="bg-white rounded-lg shadow-md p-6 text-left mb-8">
                  <h3 className="font-display text-xl text-charcoal mb-4">
                    Booking Details
                  </h3>

                  <div className="space-y-4">
                    {guestsWithTreatments.map((guest) => (
                      <div
                        key={guest.id}
                        className="flex justify-between pb-2 border-b border-cream"
                      >
                        <div>
                          <p className="font-body text-xs text-gold">
                            {guest.guestName}
                          </p>
                          <p className="font-body text-sm text-charcoal">
                            {displayName(guest.treatment)}
                          </p>
                          <p className="font-body text-xs text-charcoal/50">
                            {displayDuration(guest.selectedDuration)}
                          </p>
                        </div>
                        <span className="font-body text-sm text-charcoal">
                          ฿{guest.selectedPrice.toLocaleString()}
                        </span>
                      </div>
                    ))}

                    <div className="flex items-center gap-2 text-charcoal/70">
                      <Calendar className="w-4 h-4" />
                      <span className="font-body text-sm">
                        {bookingData.date &&
                          format(
                            new Date(bookingData.date + "T12:00:00"),
                            "EEEE, MMMM d, yyyy",
                          )}{" "}
                        at {bookingData.time}
                      </span>
                    </div>

                    {bookingData.isHotelGuest && (
                      <div className="flex justify-between text-green-600">
                        <span className="font-body text-sm">
                          Hotel Discount Applied
                        </span>
                        <span className="font-body text-sm">-10%</span>
                      </div>
                    )}

                    <div className="flex justify-between pt-2">
                      <span className="font-display text-lg text-charcoal">
                        Total Paid
                      </span>
                      <span className="font-display text-xl text-gold">
                        ฿{calculateTotal().toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => router.push("/")}
                  className="bg-gold hover:bg-gold-dark text-white font-body text-sm px-8 py-3 rounded-full transition-colors"
                >
                  Return Home
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Bottom padding for mobile cart button */}
        {currentStep === "treatment" && guestsWithTreatments.length > 0 && (
          <div className="h-24 lg:hidden" />
        )}
      </main>
      <Footer />

      {/* Duration Selection Modal */}
      {durationModal && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDurationModal(null)}
          />

          {/* Modal */}
          <div className="relative max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fade-in-up">
            {/* Header with image */}
            <div className="relative h-32 overflow-hidden">
              <Image
                fill
                sizes="450px"
                src={durationModal.treatment.image}
                alt={displayName(durationModal.treatment)}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <button
                aria-label={th ? "ปิด" : "Close"}
                onClick={() => setDurationModal(null)}
                className="absolute top-3 right-3 p-2 bg-white/20 hover:bg-white/40 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <p className="text-gold text-xs font-body uppercase tracking-wider">
                  {durationModal.treatment.category}
                </p>
                <h3 className="text-white font-display text-xl">
                  {displayName(durationModal.treatment)}
                </h3>
              </div>
            </div>

            {/* Duration Options */}
            <div className="p-6">
              <h4 className="font-body text-sm font-medium text-charcoal mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold" />
                {th ? "เลือกระยะเวลา" : "Select Duration"}
              </h4>

              <div className="space-y-3">
                {parseDurationOptions(durationModal.treatment).map(
                  (option, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        handleDurationSelect(option.duration, option.price)
                      }
                      className="w-full flex items-center justify-between p-4 rounded-lg border-2 border-cream hover:border-gold bg-cream/30 hover:bg-gold/10 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold group-hover:text-white transition-colors">
                          <Clock className="w-5 h-5 text-gold group-hover:text-white" />
                        </div>
                        <span className="font-body text-sm text-charcoal">
                          {displayDuration(option.duration)}
                        </span>
                      </div>
                      <span className="font-display text-xl text-gold">
                        ฿{option.price.toLocaleString()}
                      </span>
                    </button>
                  ),
                )}
              </div>

              <p className="mt-4 text-center font-body text-xs text-charcoal/50">
                {th ? "เลือกสำหรับ" : "Selecting for:"}{" "}
                <span className="text-gold font-medium">
                  {
                    bookingData.guests.find(
                      (g) => g.id === durationModal.guestId,
                    )?.guestName
                  }
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hidden form for Pay Solutions POST submission */}
      {paymentForm && (
        <form
          ref={paymentFormRef}
          action={paymentForm.url}
          method="POST"
          style={{ display: "none" }}
        >
          {Object.entries(paymentForm.data).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
        </form>
      )}

      {/* Payment redirect overlay */}
      {paymentForm && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 border-4 border-gold/30 border-t-gold rounded-full animate-spin mx-auto mb-6" />
            <h3 className="font-display text-2xl text-charcoal mb-2">
              {th ? "กำลังไปยังหน้าชำระเงิน" : "Redirecting to Payment"}
            </h3>
            <p className="font-body text-sm text-charcoal/60">
              {th
                ? "โปรดรอสักครู่ ระบบกำลังพาไปยัง Pay Solutions เพื่อชำระเงิน"
                : "Please wait while we redirect you to Pay Solutions to complete your payment securely."}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function BookingFromUrl() {
  const params = useSearchParams();
  return (
    <BookingContent
      key={[params.get("treatment"), params.get("minutes")].join(":")}
    />
  );
}
export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <LoaderCircle className="animate-spin" aria-label="Loading" />
        </div>
      }
    >
      <BookingFromUrl />
    </Suspense>
  );
}
