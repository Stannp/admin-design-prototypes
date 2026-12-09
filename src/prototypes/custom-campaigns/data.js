// All names, accounts and figures here are made up. This repo is public.

export const STAFF = {
  pp: { name: "Alex Morgan", role: "Pre-production" },
  director: { name: "Jordan Lee", role: "Director" },
};

// Directors Sales get lower-margin quotes approved by (made-up names)
export const DIRECTORS = [
  { name: "Jordan Lee", email: "jordan.lee@…" },
  { name: "Priya Shah", email: "priya.shah@…" },
  { name: "Morgan Ellis", email: "morgan.ellis@…" },
];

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
      { id: 4, name: "Implant enquiries 2026", count: 412, invalid: 3 },
      { id: 5, name: "Hygienist reminders – Feb", count: 3920, invalid: 21 },
      { id: 6, name: "Children's check-ups – spring", count: 1688, invalid: 0 },
      { id: 7, name: "Invisalign leads – Bath", count: 266, invalid: 1 },
      { id: 8, name: "Lapsed patients 2024", count: 3104, invalid: 240 },
      { id: 9, name: "Referral partners", count: 58, invalid: 0 },
      { id: 10, name: "New practice launch – Bath", count: 9420, invalid: 5 },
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

// Settings per format, used by "Copy settings from an existing format"
export const FORMAT_SPECS = {
  "A4-LETTER": { unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5 window", fold: "Half fold", insert: "None", addressOn: "Page 1 (through the window)", x: 20, y: 45, w: 90, h: 40, ppi: "UK second class" },
  "A5-POSTCARD": { unit: "mm", width: 210, height: 148, pages: 2, trim: 3, bleed: 3, envelope: "None", fold: "None", insert: "None", addressOn: "Back page", x: 110, y: 60, w: 85, h: 40, ppi: "UK second class" },
  "C5-PLUS": { unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5 plain", fold: "Half fold", insert: "A5 postcard", addressOn: "Envelope", x: 100, y: 60, w: 100, h: 45, ppi: "UK second class" },
  "A4-LETTER-A5-INSERT": { unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5 window", fold: "Half fold", insert: "A5 postcard", addressOn: "Page 1 (through the window)", x: 20, y: 45, w: 90, h: 40, ppi: "UK second class" },
  "US-LETTER": { unit: "in", width: 8.5, height: 11, pages: 2, trim: 0, bleed: 0.125, envelope: "#10 window", fold: "Tri-fold", insert: "None", addressOn: "Page 1 (through the window)", x: 0.75, y: 2, w: 4, h: 1.125, ppi: "USPS First Class" },
  "US-6X9-POSTCARD": { unit: "in", width: 9, height: 6, pages: 2, trim: 0.125, bleed: 0.125, envelope: "None", fold: "None", insert: "None", addressOn: "Back page", x: 5, y: 2.5, w: 3.5, h: 1.5, ppi: "USPS Marketing Mail" },
  "US-LETTER-6X9-INSERT": { unit: "in", width: 8.5, height: 11, pages: 2, trim: 0, bleed: 0.125, envelope: "6x9 window", fold: "Half fold", insert: "6x9 postcard", addressOn: "Page 1 (through the window)", x: 0.75, y: 2, w: 4, h: 1.125, ppi: "USPS First Class" },
};
const BLANK_SPEC = { unit: "mm", width: "", height: "", pages: 2, trim: 0, bleed: 3, envelope: "None", fold: "None", insert: "None", addressOn: "Page 1 (through the window)", x: "", y: "", w: "", h: "", ppi: "" };
export const specFor = (code, region) => FORMAT_SPECS[code] || { ...BLANK_SPEC, unit: region === "UK" ? "mm" : "in", bleed: region === "UK" ? 3 : 0.125 };

export const OPTIONS = {
  envelope: { UK: ["None", "C5 window", "C5 plain", "C4 plain", "DL window", "C6 coloured"], US: ["None", "#10 window", "6x9 window", "9x12 flat"], CA: ["None", "#10 window", "9x12 flat"] },
  fold: ["None", "Half fold", "Tri-fold", "Z-fold"],
  insert: { UK: ["None", "A5 postcard", "A6 postcard", "DL leaflet"], US: ["None", "6x9 postcard", "4x6 postcard", "Reply envelope"], CA: ["None", "6x9 postcard", "4x6 postcard"] },
  addressOn: ["Page 1 (through the window)", "Back page", "Envelope"],
  ppi: { UK: ["UK first class", "UK second class", "UK economy"], US: ["USPS First Class", "USPS Marketing Mail", "USPS First Class flat"], CA: ["Canada Post Lettermail"] },
};

// Add-ons, picked like formats. Exactly one Postage add-on is required.
export const ADDONS = {
  UK: [
    { id: "uk-1st", name: "First class", group: "Postage" },
    { id: "uk-2nd", name: "Second class", group: "Postage" },
    { id: "uk-eco", name: "Economy", group: "Postage" },
    { id: "uk-350", name: "350gsm card upgrade", group: "Paper and finish" },
    { id: "uk-rec", name: "Recycled paper", group: "Paper and finish" },
    { id: "uk-gloss", name: "Gloss lamination", group: "Paper and finish", staffOnly: true },
    { id: "uk-track", name: "Live mail tracking", group: "Tracking and returns" },
    { id: "uk-returns", name: "Mail Returns", group: "Tracking and returns" },
    { id: "uk-hand", name: "Hand-inserted pack", group: "Production", staffOnly: true },
    { id: "uk-seal", name: "Hand-sealed envelope", group: "Production", staffOnly: true },
  ],
  US: [
    { id: "us-1st", name: "First Class", group: "Postage" },
    { id: "us-mkt", name: "Marketing Mail", group: "Postage" },
    { id: "us-100lb", name: "100lb cover upgrade", group: "Paper and finish" },
    { id: "us-matte", name: "Matte stock", group: "Paper and finish", staffOnly: true },
    { id: "us-track", name: "Live mail tracking", group: "Tracking and returns" },
    { id: "us-ncoa", name: "Address correction (NCOA)", group: "Tracking and returns" },
    { id: "us-hand", name: "Hand-inserted pack", group: "Production", staffOnly: true },
  ],
};

// The customer's own templates (the Templates tab, and "Use a template" for artwork)
export const SEED_TEMPLATES = {
  uk: [
    { id: 5501, name: "Check-up reminder postcard", format: "A5-POSTCARD", by: null, updated: "2026-11-02", variables: ["firstname", "practice"] },
    { id: 5502, name: "Whitening offer", format: "A6-POSTCARD", by: null, updated: "2026-10-20", variables: ["firstname"] },
    { id: 5503, name: "Practice letter – Bristol", format: "A4-LETTER", by: null, updated: "2026-09-14", variables: ["firstname", "lastname", "appointment_date"] },
  ],
  us: [
    { id: 8801, name: "Annual wellness postcard", format: "US-6X9-POSTCARD", by: null, updated: "2026-10-01", variables: ["firstname", "member_id"] },
  ],
};

// What each demo scenario fills in, so the flow can be clicked through quickly
export const DEMO_FILL = {
  "uk-brief": {
    name: "Bristol launch – C5 pack", format: "C5-PLUS", addons: ["uk-2nd", "uk-350", "uk-hand"], sendDate: "2026-12-16",
    artSource: "designer", artwork: "Designed in the Designer", variables: ["firstname", "practice", "appointment_date"], groupId: 3,
    note: "A5 postcard insert (customer artwork, page 3–4). 120gsm letter, 350gsm insert.",
    price: 8950, quoteRef: "Q-2026-1184", quoteFile: "Q-2026-1184 Harbour Lane Dental.xlsx", quoteApproved: true,
    lowMargin: true, directorBy: "Priya Shah", directorDate: "2026-12-04",
  },
  "us-new-format": {
    name: "Wellness reminder – 9x12 flat pack", format: "US-9X12-FLAT-BROCHURE", addons: ["us-1st", "us-matte"], sendDate: "2026-12-18",
    artSource: "pdf", artwork: "pinecrest-wellness-brochure.pdf", variables: [], groupId: 1,
    note: "Flat 9x12 envelope, 4-page brochure. Matte stock.",
    price: 19800, quoteRef: "Q-2026-1191", quoteFile: "Q-2026-1191 Pinecrest Health.xlsx", quoteApproved: true,
  },
};

// The new format each region's demo fills in (matches the account's region)
export const DEMO_NEW_FORMAT = {
  UK: {
    code: "C5-PLUS-DL-INSERT",
    name: "C5 envelope – A4 letter folded with DL leaflet insert",
    region: "UK",
    copyFrom: "C5-PLUS",
    spec: { unit: "mm", width: 210, height: 297, pages: 2, trim: 0, bleed: 3, envelope: "C5 plain", fold: "Half fold", insert: "DL leaflet", addressOn: "Envelope", x: 100, y: 60, w: 100, h: 45, ppi: "UK second class" },
  },
  US: {
    code: "US-9X12-FLAT-BROCHURE",
    name: "9x12 flat envelope – 4-page brochure",
    region: "US",
    copyFrom: "US-LETTER",
    spec: { unit: "in", width: 8.5, height: 11, pages: 4, trim: 0.125, bleed: 0.125, envelope: "9x12 flat", fold: "None", insert: "None", addressOn: "Envelope", x: 4.5, y: 4, w: 4, h: 1.5, ppi: "USPS First Class flat" },
  },
};
