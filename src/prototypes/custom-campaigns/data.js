// All names, accounts and figures here are made up. This repo is public.

export const STAFF = {
  pp: { name: "Alex Morgan", role: "Pre-production" },
  director: { name: "Jordan Lee", role: "Director" },
};

// Placeholder until the stakeholders confirm the real threshold (RMAP-663, question 21)
export const MARGIN_THRESHOLD = 20;

export const ACCOUNTS = {
  uk: {
    id: 48213,
    name: "Harbour Lane Dental Group",
    region: "UK",
    currency: "£",
    plan: "Growth",
    groups: [
      { id: 1, name: "Patients due a check-up – Jan", count: 4812, invalid: 37 },
      { id: 2, name: "Lapsed patients 2025", count: 2290, invalid: 112 },
      { id: 3, name: "New practice launch – Bristol", count: 18650, invalid: 0 },
    ],
  },
  us: {
    id: 91877,
    name: "Pinecrest Health Partners",
    region: "US",
    currency: "$",
    plan: "Premium",
    groups: [
      { id: 1, name: "Members – annual wellness reminder", count: 12840, invalid: 64 },
      { id: 2, name: "Provider directory update", count: 3105, invalid: 9 },
    ],
  },
};

// Campaigns already on each account (normal customer campaigns)
export const SEED_CAMPAIGNS = {
  uk: [
    { id: 702114, name: "Check-up reminders – Dec", format: "A5-POSTCARD", status: "Complete", recipients: 4630, cost: 2361.3, sendDate: "2026-12-01", by: null },
    { id: 701876, name: "Whitening offer", format: "A6-POSTCARD", status: "Complete", recipients: 2210, cost: 884.0, sendDate: "2026-11-14", by: null },
  ],
  us: [
    { id: 903551, name: "Flu shot reminder", format: "US-6X9-POSTCARD", status: "Complete", recipients: 11920, cost: 8105.6, sendDate: "2026-10-28", by: null },
  ],
};

// Format list. "standard" = a customer can pick it. "custom" = only staff can.
// Folders: Default is where a format is created and tested; supplier folders are where it builds.
export const SEED_FORMATS = [
  { code: "A4-LETTER", name: "A4 letter in C5 window envelope", region: "UK", type: "standard", folders: ["Default", "UK mailing house"], updated: "2026-03-02" },
  { code: "A5-POSTCARD", name: "A5 postcard", region: "UK", type: "standard", folders: ["Default", "UK mailing house"], updated: "2026-01-19" },
  { code: "A6-POSTCARD", name: "A6 postcard", region: "UK", type: "standard", folders: ["Default", "UK mailing house"], updated: "2026-01-19" },
  { code: "DL-LETTER", name: "DL letter", region: "UK", type: "standard", folders: ["Default", "UK mailing house"], updated: "2025-11-04" },
  { code: "C5-PLUS", name: "C5 envelope – A4 letter folded with insert", region: "UK", type: "custom", folders: ["Default", "UK mailing house"], updated: "2026-06-11" },
  { code: "A4-LETTER-A5-INSERT", name: "A4 letter with A5 postcard insert", region: "UK", type: "custom", folders: ["Default", "UK mailing house"], updated: "2026-08-22" },
  { code: "C4-BROCHURE", name: "C4 envelope – A4 brochure, 8 pages", region: "UK", type: "custom", folders: ["Default", "UK mailing house"], updated: "2026-04-30" },
  { code: "SQUARE-CARD-C6", name: "Square greeting card in coloured envelope", region: "UK", type: "custom", folders: ["Default", "UK mailing house"], updated: "2026-09-05" },
  { code: "US-LETTER", name: "8.5x11 letter in #10 window envelope", region: "US", type: "standard", folders: ["Default", "US print partner"], updated: "2026-02-14" },
  { code: "US-6X9-POSTCARD", name: "6x9 postcard", region: "US", type: "standard", folders: ["Default", "US print partner"], updated: "2026-02-14" },
  { code: "US-4X6-POSTCARD", name: "4x6 postcard", region: "US", type: "standard", folders: ["Default", "US print partner"], updated: "2026-02-14" },
  { code: "US-LETTER-6X9-INSERT", name: "8.5x11 letter with 6x9 postcard insert", region: "US", type: "custom", folders: ["Default", "US print partner"], updated: "2026-07-19" },
  { code: "CA-LETTER", name: "8.5x11 letter", region: "CA", type: "standard", folders: ["Default", "US print partner"], updated: "2026-05-08" },
];

// Example JSON per format, used by "Copy from an existing format"
const base = (o) => JSON.stringify(o, null, 2);
export const FORMAT_JSON = {
  "A4-LETTER": base({ name: "A4-LETTER", unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5-WINDOW", addressArea: { page: 1, x: 20, y: 45, w: 90, h: 40 }, ppi: "UK-2ND-CLASS" }),
  "A5-POSTCARD": base({ name: "A5-POSTCARD", unit: "mm", width: 210, height: 148, pages: 2, trim: 3, bleed: 3, envelope: null, addressArea: { page: 2, x: 110, y: 60, w: 85, h: 40 }, ppi: "UK-2ND-CLASS" }),
  "C5-PLUS": base({ name: "C5-PLUS", unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5-PLAIN", fold: "half", inserts: [{ type: "postcard", size: "A5", pages: 2 }], addressArea: { page: "envelope", x: 100, y: 60, w: 100, h: 45 }, ppi: "UK-2ND-CLASS" }),
  "A4-LETTER-A5-INSERT": base({ name: "A4-LETTER-A5-INSERT", unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5-WINDOW", inserts: [{ type: "postcard", size: "A5", pages: 2 }], addressArea: { page: 1, x: 20, y: 45, w: 90, h: 40 }, ppi: "UK-2ND-CLASS" }),
  "US-LETTER": base({ name: "US-LETTER", unit: "in", width: 8.5, height: 11, pages: 2, trim: 0, bleed: 0.125, envelope: "NO10-WINDOW", addressArea: { page: 1, x: 0.75, y: 2, w: 4, h: 1.125 }, ppi: "USPS-FIRST-CLASS" }),
  "US-LETTER-6X9-INSERT": base({ name: "US-LETTER-6X9-INSERT", unit: "in", width: 8.5, height: 11, pages: 2, trim: 0, bleed: 0.125, envelope: "6X9-WINDOW", inserts: [{ type: "postcard", size: "6x9", pages: 2 }], addressArea: { page: 1, x: 0.75, y: 2, w: 4, h: 1.125 }, ppi: "USPS-FIRST-CLASS" }),
};
export const jsonFor = (code) => FORMAT_JSON[code] || base({ name: code, unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3 });

// What each demo scenario fills in, so the flow can be clicked through quickly
export const DEMO_FILL = {
  "uk-brief": {
    name: "Bristol launch – C5 pack", format: "C5-PLUS", postage: "Second class", sendDate: "2026-12-16",
    artwork: "harbour-lane-bristol-launch.pdf", groupId: 3,
    note: "A5 postcard insert (customer artwork, page 3–4 of PDF). 120gsm letter, 350gsm insert.",
    cost: 6420, price: 8950, quoteRef: "Q-2026-1184", quoteApproved: true,
  },
  "us-new-format": {
    name: "Wellness reminder – 9x12 flat pack", format: "US-9X12-FLAT-BROCHURE", postage: "First Class", sendDate: "2026-12-18",
    artwork: "pinecrest-wellness-brochure.pdf", groupId: 1,
    note: "Flat 9x12 envelope, 4-page brochure. Customer wants matte stock.",
    cost: 14200, price: 19800, quoteRef: "Q-2026-1191", quoteApproved: true,
  },
  "low-margin": {
    name: "Lapsed patients – letter + insert", format: "A4-LETTER-A5-INSERT", postage: "Second class", sendDate: "2026-12-17",
    artwork: "harbour-lane-lapsed-patients.pdf", groupId: 2,
    note: "A5 postcard insert, customer artwork. 100gsm letter, 300gsm insert.",
    cost: 1960, price: 2290, quoteRef: "Q-2026-1187", quoteApproved: true,
  },
};

// The new format the US scenario needs
export const DEMO_NEW_FORMAT = {
  code: "US-9X12-FLAT-BROCHURE",
  name: "9x12 flat envelope – 4-page brochure",
  region: "US",
  copyFrom: "US-LETTER",
  json: base({ name: "US-9X12-FLAT-BROCHURE", unit: "in", width: 8.5, height: 11, pages: 4, trim: 0.125, bleed: 0.125, envelope: "9X12-FLAT", fold: null, addressArea: { page: "envelope", x: 4.5, y: 4, w: 4, h: 1.5 }, ppi: "USPS-FIRST-CLASS-FLAT" }),
};
