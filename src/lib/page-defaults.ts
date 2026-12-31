import type { Pair } from "./content";

export type PageContent = {
  label: string;
  slug: string;
  kind: "SYSTEM" | "SECTION" | "CUSTOM";
  heading: string;
  intro: string | null;
  body: string | null;
  blocks: Pair[];
  image: string | null;
  imageAlt: string | null;
};

const page = (kind: PageContent["kind"], label: string, slug: string, heading: string, rest: Partial<PageContent> = {}): PageContent => ({
  label, slug, kind, heading, intro: null, body: null, blocks: [], image: null, imageAlt: null, ...rest,
});

/** First content for the site. Seeded into the database, then edited in the admin panel. */
export const PAGE_DEFAULTS: PageContent[] = [
  page("SYSTEM", "Homepage: hero", "home", "Leh Ladakh Tour Packages", {
    intro: "Private Ladakh tours to Zanskar, Nubra Valley, Pangong Lake and Hanle, planned by a local travel agency in Leh.",
  }),
  page("SECTION", "Homepage: experiences banner", "home-experiences", "Experiences that bring places to life", {
    intro: "Walk through old villages, follow the light with a camera, or cross high meadows on foot. Add any of these to your tour.",
  }),
  page("SECTION", "Homepage: custom journey", "home-cta", "Your Journey, Your Way", {
    intro: "Tell us what you want to explore. We will help you plan a personalized Ladakh or Kashmir experience.",
  }),
  page("SYSTEM", "About us", "about", "About Zanskar Thema Tour", {
    intro: "We are a travel and trekking agency based in Leh, planning customized journeys through Zanskar, Ladakh and Kashmir.",
    body: "## What we do\n\nZanskar Thema Tour arranges sightseeing tours, cultural tours, photography tours, trekking and hiking, along with the transfers that connect them. Most of our work is customized: you tell us what you hope to see, and we plan the route with you.\n\n## Where we work\n\nOur journeys cover Zanskar Valley, Suru Valley, Leh, Nubra Valley, Pangong Lake, Hanle and Tso Moriri Lake in Ladakh, and Srinagar and Sonamarg in Kashmir. Zanskar gives us our name and remains our main focus.",
    blocks: [
      { title: "Start with your interests", text: "Culture, landscapes, photography or walking: what you care about decides the route." },
      { title: "Travel at a sensible pace", text: "Ladakh is high and distances are long. We would rather plan fewer stops and more time at each." },
      { title: "Keep it personal", text: "You plan directly with us, and the itinerary stays open to changes as your ideas develop." },
    ],
  }),
  page("SYSTEM", "Tour packages", "packages", "Tour packages", { intro: "Journeys through Ladakh, Zanskar and Kashmir that you can take as planned or adapt to suit you." }),
  page("SYSTEM", "Special offers", "offers", "Special offers", { intro: "Current offers on our tours in Ladakh and Kashmir." }),
  page("SYSTEM", "Destinations", "destinations", "Destinations in Ladakh and Kashmir", { intro: "High valleys and lakes in Ladakh, and the gardens, meadows and forests of Kashmir." }),
  page("SYSTEM", "Activities", "activities", "Ways to experience Ladakh and Kashmir", { intro: "Choose one, or combine several in a single journey." }),
  page("SYSTEM", "Trekking", "trekking", "Trekking in Zanskar, Ladakh and Kashmir", { intro: "Walk through high valleys and between mountain villages on a route planned around your experience, your group and your time." }),
  page("SYSTEM", "Transfers", "transfers", "Transfer services", { intro: "Private transport in and around Ladakh, on its own or as part of your tour." }),
  page("SYSTEM", "Gallery", "gallery", "Gallery", { intro: "Photographs from Ladakh and Kashmir." }),
  page("SYSTEM", "Travel blog", "blog", "Travel blog", { intro: "Notes and practical reading for planning your time in Ladakh and Kashmir." }),
  page("SYSTEM", "Contact", "contact", "Plan your journey", { intro: "Tell us where you would like to go and when. Rough ideas are a perfectly good place to start." }),
  page("SYSTEM", "FAQ", "faq", "Frequently asked questions", { intro: "Answers to common questions about planning a trip with us." }),
  page("CUSTOM", "Privacy policy", "privacy-policy", "Privacy policy", {
    intro: "What information this website collects, why, and what you can ask us to do with it.",
    body: "## Information you give us\n\nWhen you send an enquiry we store the details you enter: your name, phone number, email address, destination, service, travel date, number of travellers and message.\n\n## How we use it\n\nWe use these details to reply to you and to plan the travel services you ask about. We do not sell your information.\n\n## Newsletter\n\nIf you subscribe to our newsletter we store your email address to send you travel news and offers. Contact us at any time to be removed.\n\n## Spam protection\n\nTo limit automated submissions, the website keeps a scrambled version of your network address for a short time. It is not used to identify you.\n\n## Cookies\n\nWe do not use advertising cookies. If we switch on Google Analytics, Google sets cookies that measure how the website is used. If you choose another language, a cookie remembers it. A session cookie is used only for staff who sign in to manage the site.\n\n## Other services\n\nIf you choose another language, Google Translate translates the page, and the text of the page is sent to Google. The map on our contact page is provided by Google. If you use it, contact us by WhatsApp or follow a link to a social network, the privacy policy of that service applies.\n\n## Your choices\n\nYou can ask us to show you, correct or delete the enquiry details we hold about you. Use the contact details on our [contact page](/contact).",
  }),
  page("CUSTOM", "Terms and conditions", "terms-and-conditions", "Terms and conditions", {
    intro: "Terms for using this website.",
    body: "## Using this website\n\nThe information on this website is provided to help you plan a journey with Zanskar Thema Tour. Please use it lawfully and do not attempt to disrupt it.\n\n## Enquiries\n\nSending an enquiry is a request for information. It does not create a booking or a contract. The arrangements, price and conditions for any trip are confirmed with you directly before you commit.\n\n## Travel information\n\nRoad access, weather, permits and local conditions in Ladakh and Kashmir change. Check important details with us before you travel.\n\n## Content\n\nText and photographs on this website belong to Zanskar Thema Tour or are used with permission. Please ask before reusing them.\n\n## Contact\n\nQuestions about these terms can be sent through our [contact page](/contact).",
  }),
];
