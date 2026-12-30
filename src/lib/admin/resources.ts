// Describes every content module in the admin panel. The list screen, the form,
// server-side validation and saving are all driven from this file.
import { ACTIVITY_CATEGORIES, DIFFICULTIES, REGIONS, TRANSFER_TYPES } from "../site";

type Base = { name: string; label: string; help?: string; required?: boolean; group?: "main" | "media" | "details" | "seo" | "side" };
export type Field = Base &
  (
    | { type: "text" | "textarea" | "markdown" | "url" | "path" | "target"; max: number }
    | { type: "slug"; from: string }
    | { type: "number" | "checkbox" | "datetime" | "image" | "video" | "images" | "strings" | "faqs" }
    | { type: "pairs"; titleLabel: string; textLabel: string; numbered?: boolean }
    | { type: "select"; options: Record<string, string> }
    | { type: "relation" | "relations"; source: "destinations" | "blogCategories" | "packages" }
  );

export type Model =
  | "package" | "destination" | "activity" | "trek" | "transfer" | "blog" | "blogCategory"
  | "galleryImage" | "offer" | "testimonial" | "fAQ" | "websitePage" | "sEOSetting" | "redirect";

export type Resource = {
  model: Model;
  plural: string;
  singular: string;
  description: string;
  /** Column used as the name of a row */
  title: string;
  subtitle?: string;
  fields: Field[];
  search: string[];
  publicPath?: string;
  hasStatus: boolean;
  orderBy: Record<string, "asc" | "desc">[];
  adminOnly?: boolean;
};

const STATUS: Field = { name: "status", label: "Visibility", type: "select", options: { DRAFT: "Draft (hidden)", PUBLISHED: "Published" }, required: true, group: "side" };
const SORT: Field = { name: "sortOrder", label: "Sort order", type: "number", help: "Lower numbers appear first.", group: "side" };
const slug = (from: string): Field => ({ name: "slug", label: "URL slug", type: "slug", from, required: true, group: "side", help: "If you change this after publishing, the old address redirects to the new one." });
const IMAGE: Field[] = [
  { name: "image", label: "Featured image", type: "image", group: "media" },
  { name: "imageAlt", label: "Featured image description", type: "text", max: 255, group: "media", help: "Describe the photo for people who cannot see it." },
];
const GALLERY: Field = { name: "gallery", label: "Image gallery", type: "images", group: "media" };
const SEO: Field[] = [
  { name: "seoTitle", label: "SEO title", type: "text", max: 255, group: "seo", help: "Around 60 characters. Leave empty to use the name." },
  { name: "seoDescription", label: "SEO description", type: "textarea", max: 500, group: "seo", help: "Around 155 characters. Leave empty to use the short description." },
  { name: "canonicalUrl", label: "Canonical URL", type: "url", max: 500, group: "seo", help: "Only needed if this content also lives at another address." },
];
const SHORT: Field = { name: "shortDescription", label: "Short description", type: "textarea", max: 400, required: true, help: "Shown on cards and in search results." };
const BLANK = "Leave empty until verified. Empty sections are hidden on the website.";
const HIGHLIGHTS: Field = { name: "highlights", label: "Highlights", type: "strings", help: BLANK };
const ITINERARY: Field = { name: "itinerary", label: "Day-wise itinerary", type: "pairs", titleLabel: "Day title", textLabel: "What happens", numbered: true };
const bySort: Record<string, "asc" | "desc">[] = [{ sortOrder: "asc" }, { id: "asc" }];

export const RESOURCES: Record<string, Resource> = {
  packages: {
    model: "package", plural: "Packages", singular: "package", title: "name", subtitle: "duration", publicPath: "/packages",
    description: "Tour packages shown on the website.", search: ["name", "shortDescription"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Package name", type: "text", max: 200, required: true },
      SHORT,
      { name: "overview", label: "Package overview", type: "markdown", max: 20000 },
      HIGHLIGHTS, ITINERARY,
      { name: "inclusions", label: "Inclusions", type: "strings" },
      { name: "exclusions", label: "Exclusions", type: "strings" },
      { name: "travelInfo", label: "Travel information", type: "markdown", max: 20000 },
      { name: "faqs", label: "FAQs", type: "faqs" },
      ...IMAGE, GALLERY, ...SEO, STATUS, slug("name"),
      { name: "destinationId", label: "Destination", type: "relation", source: "destinations", group: "side" },
      { name: "duration", label: "Duration", type: "text", max: 120, group: "side" },
      { name: "price", label: "Price", type: "text", max: 120, group: "side", help: "Internal unless you switch on the option below." },
      { name: "oldPrice", label: "Price before discount", type: "text", max: 120, group: "side", help: "Shown crossed out next to the price." },
      { name: "showPrice", label: "Show price on the website", type: "checkbox", group: "side" },
      { name: "featured", label: "Show first on the homepage", type: "checkbox", group: "side" },
      SORT,
    ],
  },
  destinations: {
    model: "destination", plural: "Destinations", singular: "destination", title: "name", subtitle: "region", publicPath: "/destinations",
    description: "Places you plan journeys to.", search: ["name", "shortDescription"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Destination name", type: "text", max: 160, required: true },
      { name: "tagline", label: "Tagline", type: "text", max: 255 },
      SHORT,
      { name: "overview", label: "Overview", type: "markdown", max: 20000 },
      HIGHLIGHTS,
      { name: "experiences", label: "Things to experience", type: "pairs", titleLabel: "Experience", textLabel: "Description", help: BLANK },
      { name: "facts", label: "Quick facts", type: "pairs", titleLabel: "Label, such as Altitude", textLabel: "Value, such as About 2,650 m", help: "Up to four short facts shown below the main photo." },
      { name: "bestTime", label: "Best time to visit", type: "markdown", max: 8000, help: "Start a line with ### to begin a new season card, for example ### Winter." },
      { name: "travelInfo", label: "Travel information", type: "markdown", max: 20000, help: "Start a line with ### to begin a new topic, for example ### Getting there." },
      { name: "faqs", label: "FAQs", type: "faqs" },
      ...IMAGE, GALLERY, ...SEO, STATUS, slug("name"),
      { name: "region", label: "Region", type: "select", options: REGIONS, required: true, group: "side" },
      SORT,
    ],
  },
  activities: {
    model: "activity", plural: "Activities", singular: "activity", title: "name", subtitle: "category", publicPath: "/activities",
    description: "Tours and experiences by theme.", search: ["name", "shortDescription"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Activity name", type: "text", max: 160, required: true },
      SHORT,
      { name: "overview", label: "Overview", type: "markdown", max: 20000 },
      HIGHLIGHTS,
      { name: "travelInfo", label: "Travel information", type: "markdown", max: 20000 },
      { name: "destinations", label: "Where you can do this", type: "relations", source: "destinations" },
      ...IMAGE, GALLERY, ...SEO, STATUS, slug("name"),
      { name: "category", label: "Category", type: "select", options: ACTIVITY_CATEGORIES, required: true, group: "side" },
      { name: "featured", label: "Show on the homepage", type: "checkbox", group: "side" },
      SORT,
    ],
  },
  trekking: {
    model: "trek", plural: "Trekking", singular: "trek", title: "name", subtitle: "location", publicPath: "/trekking",
    description: "Treks and longer walking routes.", search: ["name", "location", "shortDescription"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Trek name", type: "text", max: 200, required: true },
      SHORT,
      { name: "overview", label: "Overview", type: "markdown", max: 20000 },
      HIGHLIGHTS, ITINERARY, ...IMAGE, GALLERY, ...SEO, STATUS, slug("name"),
      { name: "destinationId", label: "Destination", type: "relation", source: "destinations", group: "side" },
      { name: "location", label: "Location", type: "text", max: 200, group: "side" },
      { name: "difficulty", label: "Difficulty", type: "select", options: DIFFICULTIES, group: "side" },
      { name: "duration", label: "Duration", type: "text", max: 120, group: "side" },
      { name: "distance", label: "Distance", type: "text", max: 120, group: "side" },
      { name: "bestSeason", label: "Best season", type: "text", max: 200, group: "side" },
      SORT,
    ],
  },
  offers: {
    model: "offer", plural: "Special offers", singular: "offer", title: "title", subtitle: "badge",
    description: "Offers appear on the homepage and the offers page until they end.", search: ["title", "description"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "title", label: "Offer title", type: "text", max: 160, required: true },
      { name: "badge", label: "Short label", type: "text", max: 40, help: "For example 10% off." },
      { name: "description", label: "Description and conditions", type: "textarea", max: 600, required: true },
      ...IMAGE, STATUS,
      { name: "packageId", label: "Package", type: "relation", source: "packages", group: "side", help: "The offer links to this package." },
      { name: "validUntil", label: "Ends on", type: "datetime", group: "side", help: "The offer is removed from the website after this." },
      SORT,
    ],
  },
  transfers: {
    model: "transfer", plural: "Transfers", singular: "transfer service", title: "name", subtitle: "type",
    description: "Transport services and vehicles.", search: ["name", "description"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Service name", type: "text", max: 160, required: true },
      { name: "description", label: "Description", type: "textarea", max: 4000, required: true },
      { name: "vehicles", label: "Vehicles", type: "pairs", titleLabel: "Vehicle", textLabel: "Details, such as seats and luggage" },
      ...IMAGE, STATUS,
      { name: "type", label: "Type", type: "select", options: TRANSFER_TYPES, required: true, group: "side" },
      SORT,
    ],
  },
  blog: {
    model: "blog", plural: "Blog articles", singular: "article", title: "title", subtitle: "author", publicPath: "/blog",
    description: "Travel stories and planning advice.", search: ["title", "excerpt", "author"], hasStatus: true, orderBy: [{ createdAt: "desc" }],
    fields: [
      { name: "title", label: "Title", type: "text", max: 200, required: true },
      { name: "excerpt", label: "Summary", type: "textarea", max: 400, required: true, help: "Shown in article lists and search results." },
      { name: "content", label: "Article", type: "markdown", max: 200000, required: true },
      ...IMAGE, ...SEO, STATUS, slug("title"),
      { name: "author", label: "Author", type: "text", max: 120, required: true, group: "side" },
      { name: "categoryId", label: "Category", type: "relation", source: "blogCategories", group: "side" },
      { name: "tags", label: "Tags", type: "strings", group: "side" },
      { name: "publishedAt", label: "Publication date", type: "datetime", group: "side", help: "Filled in when you publish. A future date schedules the article." },
    ],
  },
  "blog-categories": {
    model: "blogCategory", plural: "Blog categories", singular: "category", title: "name", subtitle: "slug",
    description: "Groups for blog articles.", search: ["name"], hasStatus: false, orderBy: [{ name: "asc" }],
    fields: [{ name: "name", label: "Category name", type: "text", max: 120, required: true }, { name: "slug", label: "URL slug", type: "slug", from: "name", required: true }],
  },
  gallery: {
    model: "galleryImage", plural: "Gallery", singular: "image", title: "title", subtitle: "category",
    description: "Photographs and videos for the gallery page and homepage.", search: ["title", "alt", "category"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "image", label: "Image", type: "image", required: true, help: "For a video, this is the cover." },
      { name: "video", label: "Video", type: "video", help: "Optional. MP4 or WebM, up to 60 MB." },
      { name: "title", label: "Title", type: "text", max: 200, required: true },
      { name: "alt", label: "Image description (alt text)", type: "text", max: 255, required: true, help: "Describe what the photo shows." },
      STATUS,
      { name: "category", label: "Category", type: "text", max: 80, group: "side", help: "For example Zanskar or Monasteries. Used as a filter." },
      { name: "featured", label: "Feature on the homepage", type: "checkbox", group: "side" },
      SORT,
    ],
  },
  testimonials: {
    model: "testimonial", plural: "Reviews", singular: "review", title: "name", subtitle: "trip",
    description: "Copy real Google reviews here word for word, or add quotes from guests who agreed. They appear on the homepage.", search: ["name", "quote"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "name", label: "Guest name", type: "text", max: 120, required: true },
      { name: "quote", label: "What they said", type: "textarea", max: 3000, required: true },
      { name: "location", label: "Where they are from", type: "text", max: 120 },
      { name: "trip", label: "Trip taken", type: "text", max: 200 },
      STATUS,
      { name: "rating", label: "Stars (1 to 5)", type: "number", group: "side", help: "Leave empty if the guest gave no stars." },
      { name: "fromGoogle", label: "This is a Google review", type: "checkbox", group: "side" },
      SORT,
    ],
  },
  faqs: {
    model: "fAQ", plural: "FAQs", singular: "FAQ", title: "question",
    description: "General questions. Destination and package questions are edited with that destination or package.", search: ["question", "answer"], hasStatus: true, orderBy: bySort,
    fields: [
      { name: "question", label: "Question", type: "text", max: 300, required: true },
      { name: "answer", label: "Answer", type: "textarea", max: 5000, required: true },
      STATUS, SORT,
    ],
  },
  pages: {
    model: "websitePage", plural: "Website pages", singular: "page", title: "label", subtitle: "heading",
    description: "Homepage sections, page introductions, policies and any extra pages you add.", search: ["label", "heading"], hasStatus: true, orderBy: [{ kind: "asc" }, { id: "asc" }],
    fields: [
      { name: "label", label: "Name in this panel", type: "text", max: 160, required: true },
      { name: "heading", label: "Heading", type: "text", max: 200, required: true },
      { name: "intro", label: "Introduction", type: "textarea", max: 2000 },
      { name: "body", label: "Body text", type: "markdown", max: 100000 },
      { name: "blocks", label: "Content blocks", type: "pairs", titleLabel: "Heading", textLabel: "Text", help: "Used by the about page and homepage sections." },
      ...IMAGE, STATUS, slug("heading"),
    ],
  },
  "seo-pages": {
    model: "sEOSetting", plural: "Page SEO", singular: "SEO entry", title: "path", subtitle: "title",
    description: "Titles and descriptions for standard pages.", search: ["path", "title"], hasStatus: false, orderBy: [{ path: "asc" }],
    fields: [
      { name: "path", label: "Page address", type: "path", max: 190, required: true, help: "For example /about" },
      { name: "title", label: "Meta title", type: "text", max: 255, help: "Around 60 characters." },
      { name: "description", label: "Meta description", type: "textarea", max: 500, help: "Around 155 characters." },
      { name: "canonicalUrl", label: "Canonical URL", type: "url", max: 500 },
      { name: "ogImage", label: "Sharing image", type: "image" },
      { name: "noindex", label: "Ask search engines not to list this page", type: "checkbox" },
    ],
  },
  redirects: {
    model: "redirect", plural: "Redirects", singular: "redirect", title: "fromPath", subtitle: "toPath",
    description: "Send visitors from old addresses to new ones. A redirect applies only when no page exists at the old address.", search: ["fromPath", "toPath"], hasStatus: false, orderBy: [{ fromPath: "asc" }],
    fields: [
      { name: "fromPath", label: "Old address", type: "path", max: 190, required: true, help: "For example /old-page" },
      { name: "toPath", label: "New address", type: "target", max: 500, required: true, help: "A path such as /packages, or a full https:// address." },
    ],
  },
};

export const SETTINGS_FIELDS: Field[] = [
  { name: "companyName", label: "Company name", type: "text", max: 160, required: true },
  { name: "phones", label: "Contact numbers", type: "strings", help: "The first is shown most prominently." },
  { name: "emails", label: "Email addresses", type: "strings" },
  { name: "address", label: "Office address", type: "textarea", max: 300, required: true },
  { name: "footerText", label: "Footer introduction", type: "textarea", max: 1000, required: true },
  { name: "defaultSeoTitle", label: "Homepage and default SEO title", type: "text", max: 255, required: true, group: "seo" },
  { name: "defaultSeoDescription", label: "Default SEO description", type: "textarea", max: 500, required: true, group: "seo" },
  { name: "defaultOgImage", label: "Default sharing image", type: "image", group: "seo" },
  { name: "googleAnalyticsId", label: "Google Analytics ID", type: "text", max: 40, group: "seo", help: "Starts with G-. Leave empty to switch analytics off." },
  { name: "googleVerification", label: "Google Search Console code", type: "text", max: 120, group: "seo", help: "Choose the HTML tag method and paste only the content value." },
  { name: "logo", label: "Logo", type: "image", group: "side", help: "Leave empty to use the round butter lamp logo with the company name." },
  { name: "whatsappNumber", label: "WhatsApp number", type: "text", max: 40, group: "side", help: "Include the country code. WhatsApp buttons stay hidden until this is set." },
  { name: "notificationEmail", label: "Send enquiry alerts to", type: "text", max: 190, group: "side", help: "Leave empty to use the email addresses above." },
  { name: "googleReviewsUrl", label: "Google reviews link", type: "url", max: 500, group: "side", help: "Copy it with the Share button on your Google Maps listing." },
  { name: "facebookUrl", label: "Facebook", type: "url", max: 300, group: "side" },
  { name: "instagramUrl", label: "Instagram", type: "url", max: 300, group: "side" },
  { name: "youtubeUrl", label: "YouTube", type: "url", max: 300, group: "side" },
  { name: "tripadvisorUrl", label: "Tripadvisor", type: "url", max: 300, group: "side" },
];

export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 150);
