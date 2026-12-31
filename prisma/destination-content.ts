import { db } from "../src/lib/db";

// Starting text for the destination pages. Distances and heights are rounded, and
// anything that changes (permits, road openings, ticket timings) is left as a question to check.
type Pair = [title: string, text: string];
type Content = { facts: Pair[]; overview: string; highlights: string[]; experiences: Pair[]; bestTime: string; travelInfo: string; faqs: Pair[] };

const ALTITUDE = "Plan at least 48 hours of rest in Leh before going higher, as the Leh administration advises. Drink water, keep the first days easy, and speak to your doctor before travelling if you have a heart or breathing condition.";
const PERMITS = "Rules for permits and entry fees near the border differ for Indian and foreign visitors, and they change. Carry a valid photo ID and ask us what applies on your dates before you travel.";

export const destinationContent: Record<string, Content> = {
  gulmarg: {
    facts: [["Altitude", "About 2,650 m"], ["From Srinagar", "About 50 km by road"], ["Snow season", "Usually December to March"], ["Known for", "Gondola and ski slopes"]],
    overview: "Gulmarg sits in a cup-shaped valley in the Pir Panjal range, with a broad open meadow at its centre and pine and fir forest all around. In summer the meadow is green and dotted with flowers. In winter the same ground lies under deep snow and becomes one of India's best-known places to ski.\n\nThe Gulmarg Gondola climbs from the edge of the meadow towards Apharwat in two stages. Below it are quieter things to do: forest walks, pony trails, an old church and temple, and one of the highest golf courses in the country. Many people come for the day from Srinagar, but a night here lets you see the meadow early and late, when it is at its calmest.",
    highlights: ["Gondola ride towards Apharwat", "Snow and skiing in winter", "Flower meadows in early summer", "St Mary's Church and Maharani Temple", "Pine forest walks and pony trails", "The shrine of Baba Reshi"],
    experiences: [
      ["Ride the Gondola", "The cable car runs in two stages: first to Kongdoori, then higher towards Apharwat at around 3,950 m. The upper stage depends on weather."],
      ["Play in the snow", "Ski and snowboard on the slopes, or keep it simple with a sledge and a snow walk. Beginners usually start on the gentle ground near the meadow."],
      ["Walk to Khilanmarg", "A small open valley above Gulmarg, reached on foot or by pony, with wide views when the sky is clear."],
      ["See Alpather Lake", "A high lake about 13 km from Gulmarg. It stays frozen for much of the year, so this is a summer outing."],
      ["Visit the old church and temple", "St Mary's Church stands near the golf course, and the red-roofed Maharani Temple looks over the meadow from a small rise."],
      ["Stop at Baba Reshi", "The shrine of a much-loved Kashmiri saint of the 15th century, in the forest below Gulmarg."],
    ],
    bestTime: "### Spring and summer\nApril to June brings green meadows, flowers and mild days. It is also the busiest time.\n\n### Autumn\nSeptember to November is quieter, with cool air and often clear views. Evenings turn cold quickly.\n\n### Winter\nDecember to March is for snow. January to March is the usual choice for skiing.",
    travelInfo: "### Getting there\nThe nearest airport is in Srinagar. The road runs through Tangmarg, and the last 12 km climb through pine and fir forest.\n\n### In winter\nSnow can slow or close the road above Tangmarg, and you may need to change to a vehicle fitted for snow. Keep some spare time in your plan.\n\n### What to pack\nWarm layers even in summer, as the upper Gondola station is much colder than the meadow. In winter, add waterproof shoes, gloves and a cap.\n\n### Gondola tickets\nTickets are sold by the operator and can run out in busy weeks. Check timings and book before the day of your visit.\n\n### Where to stay\nHotels around the meadow are close to the Gondola and the snow, but there are not many. Tangmarg, lower down, is another choice. Book early for winter.\n\n### Food\nHotels serve Kashmiri and North Indian meals. Small stalls sell tea, kahwa and snacks near the Gondola.",
    faqs: [["Can I visit Gulmarg as a day trip from Srinagar?", "Yes. It is about 50 km each way by road. Stay a night if you want both Gondola stages or time to ski without hurrying."], ["Is there snow in Gulmarg all year?", "The meadow usually has snow from December to March. Higher ground near Apharwat can hold snow later into the year."], ["Is the Gondola always open?", "No. It depends on weather and maintenance, and the upper stage closes more often than the lower one. Keep a second day free if the ride matters to you."]],
  },
  srinagar: {
    facts: [["Altitude", "About 1,585 m"], ["Airport", "Srinagar"], ["Tulip season", "Usually late March to April"], ["Known for", "Dal Lake and Mughal gardens"]],
    overview: "Srinagar is Kashmir's largest city, set around Dal Lake and along the Jhelum river. Shikaras cross the lake from early morning, houseboats line its edge, and the Zabarwan hills rise straight behind the gardens on the eastern shore.\n\nThe Mughal gardens step down towards the water in terraces. Across the lake is the old city, with its wooden bridges, shrines, bazaars and workshops. Most journeys in Kashmir begin here, and it makes a comfortable base for days in Gulmarg and Sonamarg.",
    highlights: ["Shikara ride on Dal Lake", "Shalimar and Nishat gardens", "Tulip garden in spring", "Hazratbal on the lakeshore", "Old city, shrines and bazaars", "Views from Shankaracharya hill"],
    experiences: [
      ["Cross Dal Lake by shikara", "Go early for still water and soft light, or near sunset for the hills. The lake covers about 18 sq km, so there is always a quiet corner."],
      ["Walk the Mughal gardens", "Shalimar Bagh was laid out in 1619 by Emperor Jahangir. Nishat, close by, has the widest view over the lake."],
      ["See the tulips", "The Indira Gandhi Memorial Tulip Garden lies at the foot of the Zabarwan hills. It opens only for a few weeks each spring."],
      ["Explore the old city", "Visit Jamia Masjid and its forest of deodar pillars, then walk through lanes of copper, spice and shawl shops."],
      ["Visit Hazratbal", "A white marble shrine on the shore of Dal Lake, and one of the most important in Kashmir. Dress modestly."],
      ["Climb to Shankaracharya", "An old stone temple on a hill above the lake, with the whole city below."],
    ],
    bestTime: "### Spring\nLate March to May brings blossom and tulips. The tulip dates move with the weather each year.\n\n### Summer\nJune to August is warm and green, good for the lake and gardens.\n\n### Autumn\nSeptember to November is dry and cool, and the chinar trees turn red and gold.\n\n### Winter\nDecember to February is cold, often with snow on the gardens and rooftops.",
    travelInfo: "### Getting there\nSrinagar has its own airport with flights from major Indian cities. By road, the city is linked to Jammu in the south and to Ladakh over Zoji La.\n\n### Getting around\nA private cab suits the gardens and lakeshore. The old city is best on foot.\n\n### What to pack\nLight clothes with a warm layer from April to October, and proper winter clothing from November to March. Carry a scarf for shrines and mosques.\n\n### Phones\nPrepaid SIM cards from other parts of India may not work in Jammu and Kashmir. Check with your operator before you travel.\n\n### Where to stay\nChoose a houseboat on Dal or Nigeen Lake, or a hotel near Boulevard Road or the city centre. Nigeen is the quieter lake. Tulip season fills early.\n\n### Food\nTry wazwan dishes such as rogan josh, rista and gushtaba. Drink kahwa, or pink noon chai with fresh bread from a local baker.",
    faqs: [["How many days should I spend in Srinagar?", "Two full days cover the lake, the gardens and the old city. Add a day each for Gulmarg and Sonamarg."], ["When does the tulip garden open?", "Usually from late March into April, for a few weeks. The dates are announced each year, so ask us before you book flights around it."], ["Can I see Gulmarg and Sonamarg from Srinagar?", "Yes. Gulmarg is about 50 km away and Sonamarg about 80 km, so both work as day trips or overnight stops."]],
  },
  sonamarg: {
    facts: [["Altitude", "About 2,740 m"], ["From Srinagar", "About 80 km by road"], ["Drive", "Around 2.5 to 3 hours"], ["Known for", "Meadows and Thajiwas glacier"]],
    overview: "Sonamarg lies in the Sindh valley, where the road from Srinagar begins its climb towards Zoji La and Ladakh. Meadows run beside the river, forest covers the lower slopes, and glaciers sit in the folds of the peaks above.\n\nIt was once cut off by snow every winter. The Sonamarg tunnel, opened in January 2025, now gives the valley a road link through the colder months too. Come for a day by the river and the Thajiwas glacier, or stop for a night on the way between Kashmir and Ladakh.",
    highlights: ["Walk or pony ride to Thajiwas glacier", "Meadows beside the Sindh river", "Snow views in winter", "Gateway to Zoji La and Ladakh", "Starting area for high lake treks", "Riverside camping in summer"],
    experiences: [
      ["Go to Thajiwas glacier", "About 3 km from Sonamarg, on foot or by pony. Enjoy it from a safe distance, as ice can break away without warning."],
      ["Spend time by the river", "The Sindh runs cold and fast past open meadows. It is a good place for a slow lunch and photographs."],
      ["Drive towards Zoji La", "The pass at about 3,500 m links Kashmir with Ladakh. The road is steep and depends on weather and traffic control."],
      ["Trek to the high lakes", "Sonamarg is the usual starting point for the Kashmir Great Lakes trek, a summer route for people used to long walking days."],
      ["Camp in the valley", "In the warm months, tents by the river give you clear mornings and a sky full of stars."],
      ["See the valley in snow", "Winter turns the meadows white. Services are fewer then, so plan the day with a local driver."],
    ],
    bestTime: "### Spring\nApril and May bring melting snow, full streams and fresh green on the lower meadows.\n\n### Summer\nJune to September is best for meadows, glacier walks, camping and treks.\n\n### Winter\nDecember to March is for snow scenery. The glacier path and Zoji La are usually closed to visitors.",
    travelInfo: "### Getting there\nThe nearest airport is in Srinagar. The drive follows the Srinagar to Leh highway through Ganderbal and Kangan.\n\n### Going on to Ladakh\nZoji La usually closes for part of the winter and can close at short notice for snow or landslides. Check the road before you set out.\n\n### Local transport\nPonies and local vehicles are used for Thajiwas. Agree on the price and the route before you start.\n\n### What to pack\nA warm jacket in every season, shoes with grip, and rain protection in summer.\n\n### Where to stay\nHotels line the main road, and camps open by the river in the warmer months. Many places close in winter, so check first.\n\n### Food\nRestaurants and dhabas along the main road serve Kashmiri and North Indian food. Carry snacks for Thajiwas.",
    faqs: [["Is Sonamarg open in winter?", "The tunnel opened in January 2025 keeps the road link open in winter, although heavy snow can still cause delays. The glacier path and Zoji La are a different matter and are usually closed then."], ["Can I do Sonamarg in one day?", "Yes. It is around 2.5 to 3 hours from Srinagar each way. Start early if you want to walk to Thajiwas."], ["Can I continue from Sonamarg to Leh?", "Yes, when Zoji La is open. The road goes on through Drass and Kargil, and most travellers stop for a night at Kargil."]],
  },
  "zanskar-valley": {
    facts: [["Main town", "Padum, about 3,600 m"], ["From Kargil", "About 235 km over Pensi La"], ["Road season", "Mostly June to October"], ["Known for", "Monasteries and long treks"]],
    overview: "Zanskar is a high valley behind the main Himalayan range, where whitewashed monasteries sit above barley fields and wide stony rivers. For generations it was closed off by snow for most of the year, and village life still follows the seasons closely.\n\nPadum is the main town and the natural base. From here you can reach Karsha, the largest monastery in the valley, the old palace at Zangla, and the trail to Phugtal, a monastery built around the mouth of a cave. Zanskar rewards time. Distances look short on a map, but the roads are slow and the best moments are often in the villages between.",
    highlights: ["Karsha, Zanskar's largest monastery", "Phugtal cave monastery", "Drang-Drung glacier from Pensi La", "The old palace at Zangla", "Village life around Padum", "Trekking between remote valleys"],
    experiences: [
      ["Visit Karsha monastery", "White buildings climb a red cliff across the valley from Padum. Go in the morning, when you may hear prayers."],
      ["Walk to Phugtal", "The monastery clings to a cliff around a great cave. The final part is on foot, so allow a full day and some reserve energy."],
      ["Cross Pensi La", "The pass at about 4,400 m joins Zanskar with the Suru valley. Drang-Drung, one of Ladakh's largest glaciers, comes into view near the top."],
      ["See Zangla and Stongdey", "An old hilltop palace and a monastery high above the river, easily joined in one day from Padum."],
      ["Stop at Sani", "A monastery on flat ground near Padum, believed to be among the oldest in the region."],
      ["Trek through the valley", "Routes link villages, passes and monasteries. Choose one that fits your fitness and the days you have."],
    ],
    bestTime: "### Early summer\nJune brings snow on the passes and fresh green in the fields. Road opening dates vary from year to year.\n\n### High summer\nJuly to September is the main season for road journeys, monasteries and treks.\n\n### Winter\nNovember to April is very cold, and roads can close for long periods. Winter travel needs experience and careful planning.",
    travelInfo: "### Getting there\nThe classic road runs from Kargil through the Suru valley and over Pensi La. Other routes reach Padum from Darcha over Shinku La and from the Leh side. Which one is best depends on the season and road work.\n\n### Time on the road\nAllow 8 to 10 hours between Kargil and Padum, and consider a night at Rangdum on the way.\n\n### Altitude\nPadum is as high as Leh and the passes are higher. Rest well in Leh or Kargil first, and keep the first day in Zanskar easy.\n\n### What to carry\nCash, personal medicine, warm layers and sun protection. ATMs, fuel and phone signal are limited outside Padum.\n\n### Where to stay\nPadum has guest houses, small hotels and homestays. Karsha, Zangla and other villages have simple family homestays. Rooms are limited and many places close in winter, so book ahead.\n\n### Food\nExpect simple, filling meals: thukpa, momos, skyu, rice and dal, with butter tea. Padum has small restaurants. Carry snacks for long road days.",
    faqs: [["How many days do I need for Zanskar?", "Plan at least five or six days from Leh and back, including travel. Add more for Phugtal or a trek."], ["When does the road to Zanskar open?", "Pensi La usually opens around early to mid June and closes with the autumn snow. Dates change every year, so ask us before booking."], ["Is Zanskar suitable for families?", "Yes, with an easy pace and time to adjust to the height. Drives are long and facilities simple, so tell us the ages of your children."]],
  },
  "suru-valley": {
    facts: [["Starts at", "Kargil"], ["Kargil to Rangdum", "About 130 km"], ["Highest peak", "Nun, 7,135 m"], ["Known for", "Green fields and Nun Kun views"]],
    overview: "The Suru valley runs south from Kargil, following the river past some of the greenest farmland in Ladakh. Villages stand among willow, poplar and barley, with the snow peaks of Nun and Kun rising behind them.\n\nFurther up, the fields give way to glaciers and open ground at Rangdum, where a small monastery stands alone on a hill. Most people pass through on the way to Zanskar. Stay a night or two and you will find easy walks, friendly villages and some of the finest mountain views in the region.",
    highlights: ["Views of Nun and Kun from Panikhar", "Parkachik glacier beside the road", "Rock-carved Buddha at Kartse Khar", "Rangdum monastery and plain", "Farming villages around Sankoo", "The road to Pensi La and Zanskar"],
    experiences: [
      ["Look up at Nun and Kun", "Panikhar is the best-known viewpoint for the two peaks, both above 7,000 m. Mornings are usually clearest."],
      ["Stop at Parkachik glacier", "Ice falls from the slopes of Nun Kun right down to the Suru river. View it from the road and keep well back from the edge."],
      ["Find the Kartse Khar Buddha", "A tall standing Buddha carved into a rock face, a short way off the main road near Sankoo."],
      ["Stay near Rangdum", "A wide, silent plain ringed by coloured mountains, with an 18th-century monastery on a low hill."],
      ["Walk between villages", "Paths follow water channels and fields. It is an easy way to see daily life and stretch your legs after the drive."],
    ],
    bestTime: "### Early summer\nMay and June bring blossom, new fields and plenty of snow on the peaks. The upper valley opens later.\n\n### High summer\nJuly to September is best for the full road to Rangdum and on to Zanskar.\n\n### Winter\nThe lower valley near Kargil stays inhabited and cold. The upper road is usually closed by snow.",
    travelInfo: "### Getting there\nKargil is the starting point, on the Srinagar to Leh highway. Sankoo is about 40 km south, then Panikhar, Parkachik and Rangdum.\n\n### Road conditions\nThe road is better in the lower valley and rougher beyond. Streams from melting snow can slow you down on summer afternoons.\n\n### Staying over\nGuest houses are simple and limited in number. Fix your night stops before you leave Kargil.\n\n### What to carry\nCash, snacks, warm layers and enough fuel, as services become rare after Sankoo.\n\n### Food\nKargil has the widest choice of restaurants. Further up the valley, meals are mostly rice, dal, vegetables and bread cooked where you stay.",
    faqs: [["Is Suru valley worth a stop on the way to Zanskar?", "Yes. A night at Panikhar or Rangdum breaks a long drive and gives you a morning view of the peaks."], ["Can I visit Suru valley on its own?", "Yes. Two or three days from Kargil are enough for Sankoo, Panikhar, Parkachik and Rangdum."], ["Do I need trekking experience?", "No. Most sights are close to the road, and village walks are gentle. Longer treks need more preparation."]],
  },
  "leh-ladakh": {
    facts: [["Altitude", "About 3,500 m"], ["Airport", "Leh"], ["Rest on arrival", "At least 48 hours"], ["Road season", "Mostly May to October"]],
    overview: "Leh is Ladakh's main town and the start of most journeys here. A nine-storey palace stands above the old quarter, with narrow lanes, prayer wheels and small cafes below, and the Stok range fills the view across the Indus.\n\nThe days you spend adjusting to the altitude are a pleasure rather than a wait. Walk through the bazaar, watch the sun go down from Shanti Stupa, and then follow the Indus to the monasteries at Shey, Thiksey and Hemis. Our own office is in Leh, so help is close by throughout your trip.",
    highlights: ["Leh Palace and the old town", "Sunset at Shanti Stupa", "Thiksey, Shey and Hemis monasteries", "Meeting of the Indus and Zanskar", "Main bazaar and local crafts", "Base for Nubra, Pangong and Hanle"],
    experiences: [
      ["Walk the old town", "Lanes of mud-brick houses lead up to Leh Palace, built in the 17th century under King Sengge Namgyal."],
      ["Watch sunset at Shanti Stupa", "A white-domed stupa on a hill above town, built with the help of Japanese Buddhists. The view covers the whole valley."],
      ["Visit Thiksey and Shey", "Thiksey rises in tiers above the Indus and is often compared with the Potala in Lhasa. Shey, about 15 km from Leh, was an old royal seat."],
      ["Spend time at Hemis", "One of Ladakh's largest and best-known monasteries, tucked into a side valley south of the river."],
      ["See the rivers meet", "Near Nimmu, the Indus and the Zanskar join in two different colours. In summer the Zanskar is also used for rafting."],
      ["Try Ladakhi food", "Look for thukpa, momos, skyu and butter tea in the small kitchens around the bazaar."],
    ],
    bestTime: "### Summer\nMay to September is the main season, with open roads, mild days and cool nights. July and August are busiest.\n\n### Autumn\nLate September and October bring golden poplars, clear air and fewer people.\n\n### Winter\nNovember to March is very cold and quiet. Flights keep Leh connected, but many hotels and high roads close.",
    travelInfo: `### Getting there\nLeh has its own airport. By road, there are two highways, from Srinagar through Kargil and from Manali over high passes. Both usually close for part of the winter.\n\n### Altitude\n${ALTITUDE}\n\n### Permits\n${PERMITS}\n\n### Phones and cash\nPrepaid SIM cards from other parts of India may not work in Ladakh. Leh has ATMs, but carry cash for journeys outside town.` + "\n\n### Where to stay\nLeh has hotels, guest houses and homestays for most budgets, from the busy market to quiet lanes in Changspa. July and August fill early.\n\n### Food\nTry thukpa, momos and skyu in the old town. Leh also has Indian, Tibetan and other restaurants, and bakeries. Some close in winter.",
    faqs: [["How long should I rest after landing in Leh?", "At least 48 hours before going to higher places such as Khardung La or Pangong. Keep the first day free of sightseeing."], ["How many days do I need in Ladakh?", "Six or seven days allow for rest, the monasteries near Leh, Nubra and Pangong. Add three or four more for Hanle and Tso Moriri."], ["Is it better to fly or drive to Leh?", "Flying saves time but brings you to 3,500 m at once. The Srinagar road climbs more slowly and gives your body longer to adjust."]],
  },
  "nubra-valley": {
    facts: [["Altitude", "About 3,050 m"], ["From Leh", "About 120 km to Diskit"], ["Route", "Over Khardung La"], ["Known for", "Sand dunes and orchards"]],
    overview: "North of Leh, the road climbs over Khardung La and drops into a broad valley shaped by the Shyok and Nubra rivers. Here, sand dunes lie next to orchards, and monasteries look down on wide grey riverbeds.\n\nDiskit and Hunder are the usual base. From there, one arm of the valley leads to the hot springs of Panamik and the monastery at Sumur, and the other to Turtuk, a Balti village of stone lanes and apricot trees. Nubra is lower than Leh, so nights are more comfortable, but you must still cross a very high pass to reach it.",
    highlights: ["Drive over Khardung La", "Maitreya statue at Diskit", "Hunder dunes and two-humped camels", "Balti village of Turtuk", "Hot springs at Panamik", "Samstanling monastery at Sumur"],
    experiences: [
      ["Visit Diskit monastery", "The oldest and largest monastery in Nubra. A Maitreya Buddha about 32 m tall faces down the valley from the hill beside it."],
      ["Walk the Hunder dunes", "Cold desert sand between river and mountain, best in the hour before sunset. Bactrian camels, with two humps, live here."],
      ["Spend a day in Turtuk", "Opened to visitors in 2010. Expect green fields, wooden houses, apricots in summer and a culture different from the rest of Ladakh."],
      ["Warm up at Panamik", "A small village known for its natural hot spring, on the Nubra river side of the valley."],
      ["See Sumur", "Samstanling monastery stands among trees above the village, quieter than Diskit."],
      ["Stop on Khardung La", "Take your photograph and keep the halt short. The air is thin, and it is best not to linger."],
    ],
    bestTime: "### Spring\nApril and May bring apricot blossom to the villages, with cool days and cold nights.\n\n### Summer\nJune to September is the easiest time, with open roads and fruit in the orchards from July.\n\n### Winter\nDecember to March is cold and quiet. Snow can close Khardung La without much notice.",
    travelInfo: `### Getting there\nThe drive from Leh over Khardung La takes most of a morning, longer with stops. Start early to avoid traffic at the pass.\n\n### Altitude\n${ALTITUDE}\n\n### Permits\n${PERMITS}\n\n### Good to know\nA two-night stay lets you see Turtuk or Panamik without rushing. Fuel and ATMs are limited beyond Diskit.` + "\n\n### Where to stay\nDiskit, Hunder and Sumur have hotels, guest houses and camps. Turtuk has small guest houses and homestays.\n\n### Food\nMost stays serve Indian and Ladakhi meals. In Turtuk, try Balti dishes made with buckwheat, and local apricots in season.",
    faqs: [["Is one night enough for Nubra?", "One night covers Diskit and Hunder. Stay two nights if you want to visit Turtuk or Panamik."], ["Can I go straight from Nubra to Pangong?", "There is a road along the Shyok river that avoids returning to Leh. It depends on weather and road conditions, so ask us before planning around it."], ["Is Khardung La difficult to cross?", "The road is regularly used in season, but the pass is very high. Rest in Leh for two days first and stop at the top only briefly."]],
  },
  "pangong-lake": {
    facts: [["Altitude", "About 4,350 m"], ["From Leh", "About 160 km"], ["Route", "Over Chang La"], ["Known for", "Changing blue water"]],
    overview: "Pangong is a long, narrow lake at about 4,350 m, stretching from Ladakh into Tibet. The water is slightly salty and has no outlet, and its colour shifts through the day from pale green to deep blue as the light and clouds move.\n\nSmall villages such as Spangmik, Man and Merak sit along the shore, below bare brown hills. Many people come for a few hours, yet the lake is at its best early and late. If you are well adjusted to the altitude, stay the night and see it at sunrise and under the stars.",
    highlights: ["Sunrise and sunset over the lake", "Villages along the shore", "Drive over Chang La", "Dark skies on clear nights", "Migratory birds in summer", "Quieter shores near Man and Merak"],
    experiences: [
      ["Watch the light change", "Find a quiet spot on the shore and stay for an hour. The colour changes more than you expect."],
      ["Stay for sunrise", "Early morning brings still water and few people. Nights are cold even in July, so bring warm layers."],
      ["Follow the shore to Merak", "Beyond Spangmik, the road passes smaller villages where the lake feels much emptier."],
      ["Cross Chang La", "One of Ladakh's high motorable passes, on the way from Leh. Keep the stop short."],
      ["Look for wildlife", "Marmots are often seen near the road, and water birds visit in the warmer months. Please do not feed them."],
    ],
    bestTime: "### Summer\nMay to September is the usual season, with open water and milder days. Nights stay cold.\n\n### Autumn\nLate September and October are clear and quiet, but many camps begin to close.\n\n### Winter\nThe lake usually freezes from around January. It is extremely cold, with few places to stay.",
    travelInfo: `### Getting there\nThe drive from Leh crosses Chang La and takes around five hours each way, depending on road and weather.\n\n### Altitude\nPangong is much higher than Leh. ${ALTITUDE}\n\n### Permits\n${PERMITS}\n\n### Care for the lake\nDo not drive onto the shore or into the water, and take all your rubbish back with you.` + "\n\n### Where to stay\nCamps and cottages are mostly around Spangmik. Man and Merak are quieter and have homestays. Many places close in winter, and nights are cold even in July.\n\n### Food\nMeals are usually served at your camp or homestay. There are small cafes near the main viewpoint. Carry water and snacks.",
    faqs: [["Can I visit Pangong in one day from Leh?", "Yes, but it means around ten hours on the road. A night near the lake is more relaxed if you are used to the altitude."], ["Can I swim in Pangong Lake?", "We do not recommend it. The water is very cold, the altitude is high and medical help is far away."], ["Will my phone work at the lake?", "Coverage is limited and changes from village to village. Tell your family you may be out of reach for a day or two."]],
  },
  hanle: {
    facts: [["Altitude", "4,200 to 4,500 m"], ["From Leh", "About 260 km"], ["Known for", "Dark Sky Reserve"], ["Region", "Changthang plains"]],
    overview: "Hanle is a small village on the high plains of Changthang, in the far south-east of Ladakh. There is very little artificial light, the air is dry, and the night sky is among the clearest in India.\n\nThe Indian Astronomical Observatory stands on a hill above the plain at about 4,500 m, and the land around it is protected as a dark sky reserve. By day there is a hilltop monastery, wide grassland and the chance to see wild ass. It is a long way from anywhere, and that is exactly why people come.",
    highlights: ["Some of India's darkest skies", "Indian Astronomical Observatory", "Hilltop Hanle monastery", "Wide grasslands of Changthang", "Kiang, the Tibetan wild ass", "A long, beautiful drive along the Indus"],
    experiences: [
      ["Watch the night sky", "On a clear, moonless night the Milky Way is easy to see without equipment. Local astronomy guides also show visitors the sky by telescope."],
      ["See the observatory", "Home to the Himalayan Chandra Telescope. Visiting rules and hours are set by the institute, so check before you go."],
      ["Climb to the monastery", "An old monastery on a rocky hill, looking over marsh, village and plain."],
      ["Look for wildlife", "Kiang graze on the open ground, and black-necked cranes visit the wetlands in the warmer months. Keep your distance."],
      ["Slow down in the village", "Homestays give you warm food, a simple room and time to talk with families who live here all year."],
    ],
    bestTime: "### Summer\nMay to September is the easiest time for the road and the nights are less harsh.\n\n### Autumn\nLate September and October often bring very clear skies, with sharply colder nights.\n\n### For stargazing\nChoose dates around the new moon. Bright moonlight hides most of the fainter stars.",
    travelInfo: `### Getting there\nThe road follows the Indus from Leh through Chumathang and Nyoma. Allow a full day.\n\n### Altitude\nHanle is higher than Leh and the nights are cold. ${ALTITUDE}\n\n### Permits\n${PERMITS}\n\n### Under dark skies\nUse a dim red torch, switch off vehicle lights at night and follow the reserve's lighting rules.` + "\n\n### Where to stay\nHanle has village homestays and a few small guest houses. Rooms are simple and few, so book before you leave Leh, above all near the new moon.\n\n### Food\nYour host cooks most meals, usually rice, dal, vegetables and bread. Carry snacks, as shops are few.",
    faqs: [["When is the best time of month for stargazing?", "The nights around the new moon are darkest. Send us your dates and we will check the moon phase with you."], ["How many nights should I stay in Hanle?", "Two nights give you a better chance of clear weather and a day to explore."], ["Can Hanle be joined with Tso Moriri or Pangong?", "Often, yes. The routes cross sensitive border country, so it depends on current permission and road conditions."]],
  },
  "tso-moriri-lake": {
    facts: [["Altitude", "About 4,520 m"], ["From Leh", "About 240 km"], ["Village", "Korzok"], ["Status", "Protected Ramsar wetland"]],
    overview: "Tso Moriri is a high lake in Changthang, held between rounded hills and snow peaks at about 4,520 m. It is quieter than Pangong, with only one village, Korzok, on its western shore.\n\nThe lake and its marshes have been a protected Ramsar wetland since 2002 and are a breeding place for bar-headed geese and black-necked cranes. Nomadic families graze their animals on the pastures around it. Come here for open space, birds and silence, and give yourself at least one night.",
    highlights: ["Wide, quiet shoreline", "Bar-headed geese and black-necked cranes", "Korzok village and monastery", "Nomadic pastures of Changthang", "Protected Ramsar wetland", "Hot springs at Chumathang on the way"],
    experiences: [
      ["Walk above the lake", "Gentle hills behind Korzok give a view along the full length of the water. Go slowly, as the air is thin."],
      ["Watch the birds", "Bring binoculars in summer. Stay on the paths and well away from nesting areas."],
      ["Visit Korzok monastery", "A small, active monastery at the centre of village life, said to be several hundred years old."],
      ["Meet Changpa herders", "In summer, families camp with pashmina goats, sheep and yaks on the high pasture. Ask before taking photographs."],
      ["Stop at Chumathang", "Natural hot springs beside the Indus make a welcome break on the long drive."],
    ],
    bestTime: "### Early summer\nJune brings birds, fresh pasture and snow on the peaks around the lake.\n\n### High summer\nJuly to September has the mildest weather and the most reliable roads.\n\n### Winter\nThe lake freezes and temperatures fall very low. Few places stay open, and roads can close.",
    travelInfo: `### Getting there\nThe usual road follows the Indus from Leh through Chumathang. Allow seven to eight hours with stops.\n\n### Altitude\nThis is one of the highest places to sleep on a Ladakh journey. ${ALTITUDE}\n\n### Permits\n${PERMITS}\n\n### Care for the wetland\nKeep vehicles on the road, stay quiet near birds and carry your rubbish back to Leh.` + "\n\n### Where to stay\nKorzok village has homestays and simple guest houses, with camps nearby in summer. Many close when the cold sets in.\n\n### Food\nMeals are simple and mostly served where you stay. Chumathang is a common food stop on the drive. Carry water and snacks.",
    faqs: [["Should I choose Tso Moriri or Pangong?", "Pangong is closer to Leh and has more places to stay. Tso Moriri is quieter and better for birds. With enough days, you can see both."], ["Can I stay overnight at Tso Moriri?", "Yes, around Korzok, usually in the warmer months. Rooms and camps are simple, so book ahead."], ["Is Tso Moriri safe for first-time visitors to Ladakh?", "Yes, if you go late in your trip after several nights at altitude. We do not suggest it as a first stop."]],
  },
};

const pairs = (list: Pair[]) => list.map(([title, text]) => ({ title, text }));

/** Fills pages that have never had this text. Once a page is saved in the admin panel it is left alone. */
export async function fillDestinations() {
  const done: string[] = [];
  for (const [slug, { faqs, facts, experiences, ...text }] of Object.entries(destinationContent)) {
    const d = await db.destination.findUnique({ where: { slug }, include: { faqs: true } });
    if (!d || d.facts !== null || d.overview || d.bestTime || d.travelInfo) continue;
    await db.destination.update({
      where: { slug },
      data: {
        ...text, facts: pairs(facts), experiences: pairs(experiences),
        ...(d.faqs.length ? {} : { faqs: { create: faqs.map(([question, answer], i) => ({ question, answer, sortOrder: i + 1, status: "PUBLISHED" as const })) } }),
      },
    });
    done.push(slug);
  }
  return done;
}
