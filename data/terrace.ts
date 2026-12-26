// Coordinates in the supplied 1597 × 2048 north-up image. The night image
// has the same registration. Points mark the viewing side, not survey data.
export const terraceViews = [
  { id: "north-up", title: "Terrace plan", alt: "North-up plan of the pool, fitness and dining decks" },
  { id: "poolside", title: "Poolside", alt: "Pool and lounge chairs from the south-east deck" },
  {
    id: "western-deck",
    title: "Western deck",
    alt: "View along the pool from the timber deck at its west end",
  },
  { id: "yoga-garden", title: "Yoga garden", alt: "Yoga lawn and adjacent open-air fitness deck" },
  {
    id: "private-dining",
    title: "Private dining",
    alt: "Long dining table, lounge and lawn beyond the stair core",
  },
] as const;
export const terraceSpots = [
  {
    index: 1,
    x: 1110,
    y: 705,
    polygon: "550,227 1326,227 1326,562 1370,562 1370,808 904,808 904,563 550,563",
  },
  { index: 2, x: 462, y: 408, polygon: "375,200 550,200 550,562 628,562 628,634 375,634" },
  { index: 3, x: 563, y: 1537, polygon: "177,1239 716,1239 716,1821 177,1821" },
  { index: 4, x: 927, y: 1533, polygon: "838,1442 1010,1442 1010,1804 838,1804" },
] as const;
