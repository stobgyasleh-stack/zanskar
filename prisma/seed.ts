// Creates starting content. Safe to run again: rows that already exist are left alone.
import "dotenv/config";
import { db } from "../src/lib/db";
import { PAGE_DEFAULTS } from "../src/lib/page-defaults";
import { fillDestinations } from "./destination-content";
import ladakh from "./ladakh-content.json";
import googleReviews from "./google-reviews.json";
import packagePlans from "./package-plans.json";

// Short descriptions. The full page text is in destination-content.ts.
const destinations: [string, string, string, string][] = [
  ["Zanskar Valley", "zanskar-valley", "High villages, monasteries and long walking routes",
    "A remote high-altitude valley of villages, monasteries and walking routes, and the heart of what we do."],
  ["Suru Valley", "suru-valley", "Green fields beneath great mountains",
    "A broad river valley of farming villages and mountain views, on the way between Kargil and Zanskar."],
  ["Leh Ladakh", "leh-ladakh", "Old town, monasteries and the start of most journeys",
    "Ladakh's main town, with its old quarter, palace, markets and nearby monasteries. Our office is here."],
  ["Nubra Valley", "nubra-valley", "Dunes, orchards and wide river plains",
    "A wide valley north of Leh, known for its sand dunes, orchards and hillside monasteries."],
  ["Pangong Lake", "pangong-lake", "A long blue lake in a high desert",
    "A long, high-altitude lake known for water that changes colour with the light."],
  ["Hanle", "hanle", "Quiet plains and very dark skies",
    "A quiet village on the high plains of Changthang, known for its observatory, monastery and dark night skies."],
  ["Tso Moriri Lake", "tso-moriri-lake", "Open water, high pasture and few people",
    "A high lake in Changthang, set among open hills and pastureland, with the village of Korzok on its shore."],
];

// Kashmir. Durations, itineraries, prices and inclusions are left empty until supplied.
const G = "/images/gallery/kashmir-";
const kashmir = [
  { name: "Srinagar", slug: "srinagar", tagline: "Dal Lake, gardens and the old city", image: `${G}hazratbal-winter.jpg`, imageAlt: "The white dome and minaret of Hazratbal beside Dal Lake in snow", status: "PUBLISHED",
    shortDescription: "Kashmir's largest city, on the shores of Dal Lake, known for its Mughal gardens, spring tulips and old city.",
    gallery: [{ src: `${G}srinagar-tulip-garden.jpg`, alt: "Rows of pink, yellow and white tulips below the mountains in Srinagar" }, { src: `${G}dal-lake-winter.jpg`, alt: "Dal Lake and the snow-covered city of Srinagar, with Hari Parbat fort on its hill" }, { src: `${G}tulip-fields.jpg`, alt: "Tulip fields under a wide blue sky" }] },
  { name: "Gulmarg", slug: "gulmarg", tagline: "Meadows in summer, deep snow in winter", image: `${G}cottages-in-snow.jpg`, imageAlt: "Green-roofed cottages among snow-covered conifers", status: "DRAFT",
    shortDescription: "A high meadow ringed by conifer forest, known for its snow in winter and its flowers in summer.",
    gallery: [{ src: `${G}winter-window-view.jpg`, alt: "A cup of tea held at a window above a snow-covered meadow" }] },
  { name: "Sonamarg", slug: "sonamarg", tagline: "Mountain meadows on the road to Ladakh", image: `${G}sonamarg-winter.jpg`, imageAlt: "Snow-covered peaks and forest above a mountain road", status: "PUBLISHED",
    shortDescription: "A mountain valley of meadows, forest and glacier-fed water, on the road between Srinagar and Ladakh.",
    gallery: [{ src: `${G}sonamarg-road.jpg`, alt: "A cleared road between banks of snow below forested peaks" }, { src: `${G}riverside-camp.jpg`, alt: "Colourful tents on a green riverbank" }] },
  // Draft until a photograph of Pahalgam is available.
  { name: "Pahalgam", slug: "pahalgam", tagline: "Forests and meadows beside the Lidder", image: null, imageAlt: null, status: "DRAFT",
    shortDescription: "A valley town on the Lidder river, surrounded by pine forest and meadows.", gallery: [] },
] as const;

const packages = [
  ["Sonamarg Tour Package", "sonamarg-tour-package", "sonamarg", "sonamarg-road", "A cleared road between banks of snow below forested peaks", "A journey into the mountain valley of Sonamarg.",
    "Travel into the mountains to Sonamarg, as a trip from Srinagar or as a stop on the way to Ladakh. Road conditions depend on the season, so we confirm the plan with you before you travel."],
  ["Srinagar and Gardens Tour Package", "srinagar-and-gardens-tour-package", "srinagar", "srinagar-tulip-garden", "Rows of pink, yellow and white tulips below the mountains in Srinagar", "Dal Lake, the gardens and the old city, at an easy pace.",
    "Spend your time in and around Srinagar, with Dal Lake, the gardens and the old city. If you hope to see the tulips, ask us about dates, because they flower for only a short time in spring."],
] as const;

// Outlines without prices, days or itineraries. Those are added in the admin panel.
const ladakhPackages = [
  ["Zanskar Valley Tour Package", "zanskar-valley-tour-package", "zanskar-valley", "Villages, monasteries and mountain roads in the valley we are named after.",
    "Travel through Zanskar by road, on foot, or with a mix of both. Tell us how many days you have, and we will plan the route and the stops with you."],
  ["Best Leh Ladakh Tour Package", "leh-ladakh-tour-package", "leh-ladakh", "The old town, palace, markets and monasteries around Leh.",
    "Stay in Leh and see the old town and nearby monasteries at an easy pace. Leh is high, so we leave time to get used to the altitude before you travel further."],
  ["Nubra Valley Tour Package", "nubra-valley-tour-package", "nubra-valley", "Sand dunes, orchards and hillside monasteries north of Leh.",
    "Visit Nubra from Leh, on its own or together with other parts of Ladakh. Tell us your dates and interests, and we will plan the days around them."],
  ["Pangong Lake Tour Package", "pangong-lake-tour-package", "pangong-lake", "A journey to the long, high lake known for its changing colours.",
    "Travel from Leh to Pangong Lake, and add other places along the way if you have time. Tell us your dates, and we will plan the route with you."],
  ["Suru Valley Tour Package", "suru-valley-tour-package", "suru-valley", "Farming villages, green fields and mountain views between Kargil and Zanskar.",
    "Travel through the Suru Valley on its own, or on the way to Zanskar. Tell us your dates and how many days you have, and we will plan the route and the stops with you."],
  ["Hanle Tour Package", "hanle-tour-package", "hanle", "A quiet village on the high plains, known for its observatory and dark night skies.",
    "Travel to Hanle for the open plains, the monastery and the night sky. Hanle is high and remote, so tell us your dates, and we will plan the route and time to get used to the altitude with you."],
  ["Tso Moriri Lake Tour Package", "tso-moriri-lake-tour-package", "tso-moriri-lake", "A high lake among open hills and pasture, with Korzok village on its shore.",
    "Travel to Tso Moriri on its own, or together with other parts of Ladakh. Tell us your dates, and we will plan the route and pace with you."],
  ["Snow Leopard Tour Package", "snow-leopard-tour-package", "leh-ladakh", "Winter days in the valleys of Hemis National Park, looking for the snow leopard.",
    "Snow leopards live in the high valleys around Leh all year, but winter is the best time to look for them. Snow brings the blue sheep and ibex lower, and the cats follow. This trip gives you several days in and around Hemis National Park, with nights in a village homestay.\n\nSnow leopards are wild, shy and very well hidden. Nobody can promise a sighting. More days in the field give you a better chance, so tell us how much time you have and we will plan around it."],
  ["Wildlife of Ladakh Tour Package", "wildlife-of-ladakh-tour-package", "tso-moriri-lake", "Kiang, marmots, black-necked cranes and mountain birds on the high plains of Changthang.",
    "The high plains and lakes of Changthang are home to animals that few travellers see. Kiang, the Tibetan wild ass, graze on the open ground. Marmots sit by the road, and black-necked cranes and bar-headed geese come to the wetlands in the warmer months.\n\nThis trip joins Tso Moriri and Tso Kar with time in the Indus valley. We travel slowly, stop often and keep a respectful distance. Sightings depend on the season and on luck."],
] as const;

// [file, title, description, published]
const gallery: [string, string, string, boolean][] = [
  ["dal-lake-winter", "Srinagar and Dal Lake in snow", "Dal Lake and the snow-covered city of Srinagar, with Hari Parbat fort on its hill", true],
  ["srinagar-tulip-garden", "Tulips in Srinagar", "Rows of pink, yellow and white tulips below the mountains in Srinagar", true],
  ["alpine-lakes", "High lakes of Kashmir", "Two blue mountain lakes below rocky peaks, with a line of pack horses on the trail", true],
  ["horse-on-meadow", "Horse on a green ridge", "A horse grazing beside a lone tree above a misty valley", true],
  ["village-in-blossom", "Village in blossom", "Houses among spring blossom below snow-covered mountains", true],
  ["hazratbal-winter", "Hazratbal in winter", "The white dome and minaret of Hazratbal beside Dal Lake in snow", true],
  ["terraced-village", "Terraced fields", "Wooden houses and terraced fields in drifting mist", true],
  ["meadow-reflection", "Mountain reflected in water", "A snow-streaked mountain reflected in still water beside a green meadow", true],
  ["riverside-camp", "Camp by the river", "Colourful tents on a green riverbank", true],
  ["sonamarg-winter", "Winter in the mountains", "Snow-covered peaks and forest above a mountain road", true],
  ["cottages-in-snow", "Cottages in snow", "Green-roofed cottages among snow-covered conifers", true],
  ["horses-below-peak", "Horses below a snow peak", "Horses walking across a green meadow in front of a snow-covered mountain", true],
  ["winter-window-view", "Tea with a view", "A cup of tea held at a window above a snow-covered meadow", true],
  ["snowy-mountain-road", "Road through the snow", "A snow-covered road curving around a rocky mountainside", true],
  ["snow-covered-park", "Park after snowfall", "A cleared path through a snow-covered park below a forested hill", true],
  ["sonamarg-road", "Cleared road", "A cleared road between banks of snow below forested peaks", true],
  ["tulip-fields", "Tulip fields", "Tulip fields under a wide blue sky", true],
  // Drafts. The first carries another photographer's name; the other two show the
  // same clock tower with different storeys and need checking before use.
  ["mughal-garden", "Mughal garden", "Families around the water channel of a Mughal garden", false],
  ["clock-tower-snow-1", "Clock tower in snow", "A clock tower in a snow-covered square", false],
  ["clock-tower-snow-2", "Clock tower in snow, wider view", "A tall clock tower in a snow-covered square", false],
];

const activities = [
  ["Sightseeing Tours", "sightseeing-tours", "SIGHTSEEING", "Valleys, lakes, passes and monasteries, at a pace that leaves time to stop and look.",
    "See Ladakh by road, with a route built around the places that interest you most. Tell us how many days you have, and we will suggest what fits comfortably."],
  ["Cultural Tours", "cultural-tours", "CULTURAL", "Time in monasteries, old towns and villages, and with the traditions that shape them.",
    "Cultural tours focus on monasteries, villages and everyday life in Zanskar and Ladakh. We can plan a full journey around culture, or add it to a sightseeing or trekking trip."],
  ["Photography Tours", "photography-tours", "PHOTOGRAPHY", "Journeys planned around light, landscape and unhurried time in one place.",
    "Photography needs time. We plan these journeys with fewer moves and longer stops, around the subjects you want to photograph, whether landscapes, people or night skies."],
  ["Trekking and Hiking", "trekking-and-hiking", "TREKKING", "Day hikes and longer treks through high valleys and between mountain villages.",
    "Walking is one of the best ways to understand Zanskar and Ladakh. Tell us about your experience and the time you have, and we will suggest hikes or treks to match."],
  ["Customized Tours", "customized-tours", "CUSTOMIZED", "Your own itinerary, planned with you from the first idea.",
    "Start with a place, a date or just an idea. We plan the route with you and adjust it until it fits your group, your interests and your time."],
  ["Customized Trekking", "customized-trekking", "CUSTOMIZED", "A trek shaped around your group, your experience and the days you have.",
    "If a fixed route does not suit you, we can plan a trek around your group. Share your walking experience, preferred season and number of days to begin."],
] as const;

const transfers = [
  ["Airport pickup and drop", "AIRPORT", "Transfers between Leh airport and your accommodation, arranged around your flight."],
  ["Private cab services", "PRIVATE_CAB", "A private vehicle and driver for sightseeing or travel between destinations."],
  ["Hotel transfers", "HOTEL", "Transport between your accommodation and the next stop on your journey."],
  ["Luxury vehicle transfers", "LUXURY", "A more comfortable vehicle for special trips, families or longer drives. Ask us which vehicles are available on your dates."],
  ["One-way transfers", "ONE_WAY", "A single journey between two places in Ladakh."],
  ["Round-trip transfers", "ROUND_TRIP", "Travel out and back with the same arrangement, on one day or several."],
  ["Local transportation", "LOCAL", "Transport for short trips in and around Leh."],
] as const;

const faqs = [
  ["Can you plan a customized Ladakh or Kashmir itinerary?", "Yes. Customized tours and customized treks are the main part of our work. Tell us your dates, interests and group size, and we will plan a route with you."],
  ["Which destinations do you cover?", "We plan journeys to Zanskar Valley, Suru Valley, Leh, Nubra Valley, Pangong Lake, Hanle and Tso Moriri Lake in Ladakh, and to Srinagar and Sonamarg in Kashmir. You can combine several in one trip."],
  ["Do you arrange trekking in Zanskar?", "Yes. We plan hikes and treks in Zanskar, other parts of Ladakh and Kashmir to suit your experience and the time you have."],
  ["Can you arrange airport pickup and local transport?", "Yes. We offer transfer services, including airport pickup and drop, private cabs and travel between destinations."],
  ["What should I include in my enquiry?", "Your approximate travel dates, the number of travellers, the places you would like to see and anything you especially enjoy, such as walking or photography. If you are unsure, send what you have."],
  ["Why are prices not listed on the website?", "Most journeys are planned individually, so the cost depends on your route, dates and group. Send an enquiry and we will discuss it with you."],
  ["Where is your office?", "Our office is at Hemis Complex, Upper Tukcha Road, Leh, UT Ladakh, India."],
];

const packageFaqs: Record<string, [string, string][]> = {
  "snow-leopard-tour-package": [
    [
      "Will I definitely see a snow leopard?",
      "No one can promise that. They are wild and hard to spot. Winter dates and more days in the field improve your chance."
    ],
    [
      "When should I come?",
      "January to March is the usual season for looking for snow leopards near Leh."
    ],
    [
      "How fit do I need to be?",
      "You should be able to walk uphill slowly for a few hours in the cold and at altitude. Tell us about your walking experience and we will adjust the plan."
    ]
  ],
  "wildlife-of-ladakh-tour-package": [
    [
      "Which animals might I see?",
      "Kiang and marmots are often seen in summer. Black-necked cranes, bar-headed geese and urial are possible. Sightings are never certain."
    ],
    [
      "Is this the trip for snow leopards?",
      "No. Snow leopards are best looked for in winter, on our Snow Leopard Tour."
    ],
    [
      "Do I need my own binoculars?",
      "Bring a pair if you can. Tell us if you need one and we will see what we can arrange."
    ]
  ]
};

const seo: [string, string, string][] = [
  ["/about", "About Zanskar Thema Tour | Travel Agency in Leh, Ladakh", "Zanskar Thema Tour is a Leh-based travel and trekking agency planning customized tours and treks in Zanskar, Ladakh and Kashmir."],
  ["/packages", "Ladakh and Kashmir Tour Packages | Zanskar Thema Tour", "Browse tour packages for Ladakh, Zanskar and Kashmir, or ask us to plan a customized journey around your dates and interests."],
  ["/offers", "Ladakh and Kashmir Tour Offers | Zanskar Thema Tour", "Current offers on tours in Ladakh, Zanskar and Kashmir from a Leh-based travel agency."],
  ["/destinations", "Ladakh and Kashmir Destinations | Zanskar Thema Tour", "Explore Zanskar, Leh, Nubra, Pangong, Srinagar and Sonamarg, and plan a customized Ladakh or Kashmir journey."],
  ["/activities", "Things to Do in Ladakh and Kashmir | Zanskar Thema Tour", "Sightseeing, cultural and photography tours, trekking and hiking in Ladakh, Zanskar and Kashmir, planned around your interests."],
  ["/trekking", "Trekking in Zanskar, Ladakh and Kashmir | Zanskar Thema Tour", "Plan a trek in Zanskar, Ladakh or Kashmir around your experience, your group and your time, with a Leh-based trekking agency."],
  ["/transfers", "Leh Airport Transfers and Private Cabs in Ladakh", "Airport pickup and drop, private cabs, one-way and round-trip transfers in Leh and Ladakh from Zanskar Thema Tour."],
  ["/gallery", "Ladakh and Kashmir Photo Gallery | Zanskar Thema Tour", "Photographs of the valleys, lakes, mountains and villages of Ladakh and Kashmir."],
  ["/blog", "Ladakh Travel Blog | Zanskar Thema Tour", "Articles and practical reading to help you plan a journey to Ladakh and Kashmir."],
  ["/contact", "Plan a Ladakh Trip | Contact Zanskar Thema Tour in Leh", "Send your dates and ideas to Zanskar Thema Tour in Leh, and plan a customized Ladakh tour or Zanskar trek."],
  ["/faq", "Ladakh Travel FAQ | Zanskar Thema Tour", "Answers to common questions about customized tours, trekking, transfers and planning a Ladakh trip."],
];

// Offered services from the project proposal. Wording stays general on purpose.
const moreActivities = [
  ["Adventure Activities", "adventure-activities", "ADVENTURE", "Active days in the mountains, chosen to suit the season and your group.", "Tell us what you would like to try and when you are travelling. We will suggest activities that suit the season, the place and the people in your group.", "snowy-mountain-road", "A snow-covered road curving around a rocky mountainside"],
  ["Camping", "camping", "CAMPING", "Nights under canvas beside rivers and in high meadows.", "Add a night or more of camping to your tour or trek. Tell us your dates and group size, and we will suggest a suitable place.", "riverside-camp", "Colourful tents on a green riverbank"],
  ["City Tours", "city-tours", "CITY_TOUR", "Old towns, markets, gardens and places of worship, at a walking pace.", "Spend a day or longer in Leh or Srinagar, with time for the old streets, markets and landmarks. We plan the day around what interests you.", "dal-lake-winter", "Dal Lake and the snow-covered city of Srinagar, with Hari Parbat fort on its hill"],
  ["Water Sports", "water-sports", "WATER_SPORTS", "Time on the water, where the season and conditions allow.", "What is possible depends on the place, the season and the water level. Tell us when you are travelling, and we will let you know the options.", "meadow-reflection", "A snow-streaked mountain reflected in still water beside a green meadow"],
] as const;

// Photos for places that have none yet. A photo chosen in the admin panel is never replaced.
const activityPhotos: Record<string, [string, string]> = {
  "sightseeing-tours": ["srinagar-tulip-garden", "Rows of tulips below the mountains in Srinagar"],
  "cultural-tours": ["terraced-village", "Wooden houses and terraced fields in drifting mist"],
  "photography-tours": ["horse-on-meadow", "A horse grazing beside a lone tree above a misty valley"],
  "trekking-and-hiking": ["alpine-lakes", "Two blue mountain lakes below rocky peaks, with a line of pack horses on the trail"],
  "customized-tours": ["winter-window-view", "A cup of tea held at a window above a snow-covered meadow"],
  "customized-trekking": ["horses-below-peak", "Horses walking across a green meadow in front of a snow-covered mountain"],
};
const pagePhotos: Record<string, [string, string]> = {
  home: ["/images/hero/home-ladakh.jpg", "A motorbike beside a lakeside road in Ladakh, with prayer flags, a Ladakh milestone and snowy mountains"],
  "home-experiences": ["alpine-lakes", "Two blue mountain lakes below rocky peaks in Kashmir"],
  "home-cta": ["sonamarg-winter", "Snow-covered peaks and forest above a mountain road"],
  about: ["horse-on-meadow", "A horse grazing beside a lone tree above a misty valley"],
};

/** Photos of the Ladakh destinations. Each one has a matching package photo with "-tour" in its name. */
const ladakhPhotos: Record<string, string> = {
  "zanskar-valley": "A half-frozen river winding between snowy mountains and a cliff-top monastery",
  "suru-valley": "A turquoise river running past green fields below snow-covered peaks",
  "leh-ladakh": "A hilltop monastery above snowy houses and bare poplars, with white mountains behind",
  "nubra-valley": "Two-humped camels crossing sand dunes beside a river, with snowy mountains behind",
  "pangong-lake": "A long blue lake below brown hills and snow-covered peaks",
  "hanle": "A white observatory dome above a snowy plain and a winding road",
  "tso-moriri-lake": "A deep blue lake with a rocky shore, below brown hills and snowy mountains",
};

async function main() {
  await db.websiteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Zanskar Thema Tour",
      phones: ["+91 94697 27778", "+91 96229 60346"],
      whatsappNumber: "+91 94697 27778",
      emails: ["ustobchazar@yahoo.co.in", "tsetan_tsezar@yahoo.com", "stobgyasleh@gmail.com"],
      address: "Hemis Complex, Upper Tukcha Road, Leh, UT Ladakh, India",
      footerText: "Customized tours, cultural journeys and treks in Zanskar, Ladakh and Kashmir, planned from our office in Leh.",
      defaultSeoTitle: "Leh Ladakh Tour Packages and Zanskar Tours | Zanskar Thema Tour",
      defaultSeoDescription: "Leh Ladakh tour packages from a local travel agency in Leh. Private trips to Zanskar, Nubra Valley, Pangong Lake and Hanle, plus treks and Kashmir tours.",
    },
  });
  for (const { ...p } of PAGE_DEFAULTS)
    await db.websitePage.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, status: "PUBLISHED" } });
  for (const [i, [name, slug, tagline, shortDescription]] of destinations.entries())
    await db.destination.upsert({
      where: { slug },
      update: {},
      create: { name, slug, tagline, shortDescription, gallery: [], highlights: [], experiences: [], sortOrder: i + 1, status: "PUBLISHED" },
    });
  const all = await db.destination.findMany({ select: { id: true } });
  for (const [i, [name, slug, category, shortDescription, overview]] of activities.entries())
    await db.activity.upsert({
      where: { slug },
      update: {},
      create: { name, slug, category, shortDescription, overview, gallery: [], highlights: [], featured: i < 4, sortOrder: i + 1, status: "PUBLISHED", destinations: { connect: all } },
    });
  // Kashmir is added once. After that, anything deleted in the admin panel stays deleted.
  if ((await db.destination.count({ where: { region: "KASHMIR" } })) === 0) {
    for (const [i, { gallery: photos, ...d }] of kashmir.entries())
      await db.destination.create({ data: { ...d, region: "KASHMIR", gallery: photos.map((p) => ({ ...p })), highlights: [], experiences: [], sortOrder: 20 + i,
        activities: { connect: (await db.activity.findMany({ where: { category: { not: "CULTURAL" } }, select: { id: true } })) } } });
    const idOf = async (slug: string) => (await db.destination.findUniqueOrThrow({ where: { slug } })).id;
    for (const [i, [name, slug, place, file, imageAlt, shortDescription, overview]] of packages.entries())
      await db.package.create({ data: { name, slug, destinationId: await idOf(place), image: `${G}${file}.jpg`, imageAlt, shortDescription, overview, gallery: [], highlights: [], itinerary: [], inclusions: [], exclusions: [], sortOrder: 10 + i, status: "PUBLISHED" } });
    await db.trek.create({ data: { name: "Kashmir Great Lakes Trek", slug: "kashmir-great-lakes-trek", destinationId: await idOf("sonamarg"), location: "Kashmir", image: `${G}alpine-lakes.jpg`, imageAlt: "Two blue mountain lakes below rocky peaks, with a line of pack horses on the trail",
      shortDescription: "A trek between the high mountain lakes of Kashmir.", overview: "Walk between high lakes, meadows and mountain passes in Kashmir. Tell us about your walking experience, your group and your dates, and we will plan the trek with you.", gallery: [], highlights: [], itinerary: [], sortOrder: 50, status: "PUBLISHED" } });
    await db.galleryImage.createMany({ data: gallery.map(([file, title, alt, live], i) => ({ image: `${G}${file}.jpg`, title, alt, category: "Kashmir", featured: i < 9, sortOrder: 100 + i, status: live ? "PUBLISHED" as const : "DRAFT" as const })) });
  }
  if (!(await db.package.count({ where: { destination: { region: "LADAKH" } } })))
    for (const [i, [name, slug, place, shortDescription, overview]] of ladakhPackages.entries())
      await db.package.create({ data: { name, slug, destination: { connect: { slug: place } }, shortDescription, overview, gallery: [], highlights: [], itinerary: [], inclusions: [], exclusions: [], featured: i < 7, sortOrder: i + 1, status: "PUBLISHED" } });
  const everywhere = await db.destination.findMany({ select: { id: true } });
  for (const [i, [name, slug, category, shortDescription, overview, file, imageAlt]] of moreActivities.entries())
    await db.activity.upsert({ where: { slug }, update: {}, create: { name, slug, category, shortDescription, overview, image: `${G}${file}.jpg`, imageAlt, ...(ladakh.activityPhotos as Record<string, { image: string; imageAlt: string } | undefined>)[slug], gallery: [], highlights: [], sortOrder: 10 + i, status: "PUBLISHED", destinations: { connect: category === "CITY_TOUR" ? await db.destination.findMany({ where: { slug: { in: ["leh-ladakh", "srinagar"] } }, select: { id: true } }) : everywhere } } });
  // Suggested plans. A package that was already edited in the admin panel is left alone.
  for (const [slug, plan] of Object.entries(packagePlans)) {
    const row = await db.package.findUnique({ where: { slug }, select: { itinerary: true } });
    if (row && Array.isArray(row.itinerary) && row.itinerary.length === 0) await db.package.update({ where: { slug }, data: plan });
  }
  // The photos, treks and first article supplied in December 2026. Rows edited in the admin panel are left alone.
  for (const [i, { destination, ...t }] of ladakh.treks.entries())
    await db.trek.upsert({ where: { slug: t.slug }, update: {}, create: { ...t, difficulty: t.difficulty as "MODERATE" | null, sortOrder: i + 1, status: "PUBLISHED", destination: { connect: { slug: destination } } } });
  if ((await db.galleryImage.count({ where: { category: { not: "Kashmir" } } })) === 0)
    await db.galleryImage.createMany({ data: ladakh.gallery.map((g, i) => ({ ...g, sortOrder: i + 1, status: "PUBLISHED" as const })) });
  for (const p of ladakh.posts) await db.blog.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, publishedAt: new Date(), status: "PUBLISHED" } });
  for (const [slug, photo] of Object.entries(ladakh.destinationPhotos)) await db.destination.updateMany({ where: { slug, image: null }, data: photo });
  for (const [slug, photo] of Object.entries(ladakh.packagePhotos)) await db.package.updateMany({ where: { slug, image: null }, data: photo });
  for (const [slug, photo] of Object.entries(ladakh.activityPhotos)) await db.activity.updateMany({ where: { slug, image: null }, data: photo });
  for (const [slug, photo] of Object.entries(ladakh.pagePhotos)) await db.websitePage.updateMany({ where: { slug, image: null }, data: photo });
  for (const [slug, gallery] of Object.entries(ladakh.destinationGalleries)) {
    await db.destination.updateMany({ where: { slug, gallery: { equals: [] } }, data: { gallery } });
    await db.package.updateMany({ where: { destination: { slug }, gallery: { equals: [] } }, data: { gallery } });
  }
  for (const [slug, imageAlt] of Object.entries(ladakhPhotos)) {
    await db.destination.updateMany({ where: { slug, image: null }, data: { image: `/images/destinations/${slug}.jpg`, imageAlt } });
    await db.package.updateMany({ where: { slug: { in: [`${slug}-tour`, `${slug}-tour-package`] }, image: null }, data: { image: `/images/packages/${slug}-tour.jpg` } });
  }
  for (const [slug, [file, imageAlt]] of Object.entries(activityPhotos))
    await db.activity.updateMany({ where: { slug, image: null }, data: { image: `${G}${file}.jpg`, imageAlt } });
  for (const [slug, [file, imageAlt]] of Object.entries(pagePhotos))
    await db.websitePage.updateMany({ where: { slug, image: null }, data: { image: file.startsWith("/") ? file : `${G}${file}.jpg`, imageAlt } });
  if ((await db.transfer.count()) === 0)
    await db.transfer.createMany({ data: transfers.map(([name, type, description], i) => ({ name, type, description, vehicles: [], sortOrder: i + 1, status: "PUBLISHED" as const })) });
  if ((await db.fAQ.count()) === 0)
    await db.fAQ.createMany({ data: faqs.map(([question, answer], i) => ({ question, answer, sortOrder: i + 1, status: "PUBLISHED" as const })) });
  for (const [slug, list] of Object.entries(packageFaqs)) {
    const row = await db.package.findUnique({ where: { slug }, select: { id: true, faqs: { select: { id: true } } } });
    if (row && !row.faqs.length) await db.fAQ.createMany({ data: list.map(([question, answer], i) => ({ question, answer, packageId: row.id, sortOrder: i + 1, status: "PUBLISHED" as const })) });
  }
  if ((await db.testimonial.count()) === 0)
    await db.testimonial.createMany({ data: googleReviews.map((r, i) => ({ ...r, fromGoogle: true, sortOrder: i + 1, status: "PUBLISHED" as const })) });
  await fillDestinations();
  for (const [path, title, description] of seo) await db.sEOSetting.upsert({ where: { path }, update: {}, create: { path, title, description } });
  console.log("Starting content is in place.");
}

main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
