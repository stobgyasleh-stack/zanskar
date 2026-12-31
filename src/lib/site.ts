// Vercel gives its own address, used until NEXT_PUBLIC_SITE_URL is set to the real domain.
const VERCEL_HOST = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (VERCEL_HOST ? `https://${VERCEL_HOST}` : "http://localhost:3000")).replace(/\/$/, "");

export const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}${path === "/" ? "" : path}`;

export const REGIONS = { LADAKH: "Ladakh", KASHMIR: "Kashmir" } as const;
export type RegionKey = keyof typeof REGIONS;

export const SERVICES = [
  "Sightseeing Tour",
  "Cultural Tour",
  "Photography Tour",
  "Trekking and Hiking",
  "Camping",
  "City Tour",
  "Adventure Activity",
  "Water Sports",
  "Customized Tour",
  "Customized Trekking",
  "Transfer Service",
] as const;

export const ACTIVITY_CATEGORIES = {
  SIGHTSEEING: "Sightseeing",
  CULTURAL: "Cultural tours",
  PHOTOGRAPHY: "Photography tours",
  ADVENTURE: "Adventure activities",
  HIKING: "Hiking",
  TREKKING: "Trekking",
  CAMPING: "Camping",
  CITY_TOUR: "City tours",
  WATER_SPORTS: "Water sports",
  CUSTOMIZED: "Customized experiences",
} as const;

export const DIFFICULTIES = {
  EASY: "Easy",
  MODERATE: "Moderate",
  CHALLENGING: "Challenging",
  STRENUOUS: "Strenuous",
} as const;

export const TRANSFER_TYPES = {
  AIRPORT: "Airport pickup and drop",
  PRIVATE_CAB: "Private cab",
  HOTEL: "Hotel transfer",
  LUXURY: "Luxury vehicle transfer",
  ONE_WAY: "One-way transfer",
  ROUND_TRIP: "Round-trip transfer",
  LOCAL: "Local transportation",
} as const;

export const ENQUIRY_KINDS = { ENQUIRY: "Enquiry", BOOKING: "Booking request" } as const;

export const ENQUIRY_STATUSES = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_PROGRESS: "In progress",
  CONVERTED: "Converted",
  CLOSED: "Closed",
} as const;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const whatsappHref = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(d);

export const formatDateTime = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(d);

/** The totals shown on the Google Business Profile on 31 December 2026. Update them now and then. */
export const GOOGLE_RATING = { score: "5.0", count: 34 };
