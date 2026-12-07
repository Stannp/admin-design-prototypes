// Everything a format needs, following Tom H's list (7 Dec): basics, address, return address,
// PPI, fold lines, highlighted and clear zones, integrity barcode and layup. Made-up values.

export const PAGE_OPTIONS = (maxPages) => [...Array.from({ length: Math.max(1, Number(maxPages) || 1) }, (_, i) => `Page ${i + 1}`), "Envelope"];

export const ADDRESS_FORMATS = {
  GB: ["Name, Company, Address lines, Town, Postcode", "Name, Address lines, Town, County, Postcode"],
  US: ["Name, Company, Street, City State ZIP", "Name, Street, City State ZIP+4"],
  CA: ["Name, Company, Street, City Province Postal code", "Name, Street, City Province Postal code (French)"],
};
// Envelope sizes (width × height), so the Envelope preview isn't drawn at the page size
export const ENVELOPE_SIZE = {
  "C5 window": [229, 162], "C5 plain": [229, 162], "C4 plain": [324, 229], "DL window": [220, 110], "C6 coloured": [162, 114],
  "#10 window": [9.5, 4.125], "6x9 window": [9, 6], "9x12 flat": [12, 9],
};
export const FONTS = ["Poppins", "Arial", "Helvetica", "Open Sans", "Times New Roman"];

const base = (region) => {
  const uk = region === "UK";
  return {
    unit: uk ? "mm" : "in", width: "", height: "", bleed: uk ? 3 : 0.125, minPages: 1, maxPages: 2,
    envelope: "None", insert: "None", forceClass: "",
    address: { page: "Page 1", x: "", y: "", w: "", h: "", defaultFormat: ADDRESS_FORMATS[uk ? "GB" : region === "CA" ? "CA" : "US"][0],
      formats: { GB: ADDRESS_FORMATS.GB[0], US: ADDRESS_FORMATS.US[0], CA: ADDRESS_FORMATS.CA[0] } },
    returnAddress: { on: false, page: "Page 1", x: "", y: "", w: "", h: "", font: "Poppins", size: uk ? 7 : 7, lineHeight: 1.2, colour: "#1A1A1A", align: "Left", text: "" },
    ppi: { name: "", page: "Page 1", x: "", y: "", w: "", h: "" },
    folds: [], highlights: [], clears: [],
    barcode: { on: false, x: "", y: "", w: "", h: "", content: "Mail item ID", length: 20 },
    layup: { sheetW: "", sheetH: "", across: 1, down: 1, duplex: true, overlap: 0, margin: uk ? 5 : 0.25 },
  };
};

const mm = (o) => ({ ...base("UK"), ...o });
const inch = (o) => ({ ...base("US"), ...o });

export const FULL_SPECS = {
  "A4-LETTER": mm({ width: 210, height: 297, minPages: 1, maxPages: 10, envelope: "C5 window",
    address: { ...base("UK").address, page: "Page 1", x: 20, y: 45, w: 90, h: 40 },
    returnAddress: { ...base("UK").returnAddress, on: true, page: "Page 1", x: 20, y: 38, w: 90, h: 6, text: "If undelivered, return to: PO Box 123, Bristol BS1 1AA" },
    ppi: { name: "UK second class", page: "Page 1", x: 160, y: 15, w: 35, h: 20 },
    folds: [{ dir: "Horizontal", at: 99 }, { dir: "Horizontal", at: 198 }],
    highlights: [{ label: "Envelope window", page: "Page 1", x: 20, y: 40, w: 100, h: 50 }],
    clears: [{ page: "Page 1", x: 15, y: 35, w: 110, h: 60 }],
    barcode: { on: true, x: 20, y: 90, w: 60, h: 6, content: "Mail item ID", length: 20 },
    layup: { sheetW: 450, sheetH: 640, across: 2, down: 2, duplex: true, overlap: 0, margin: 5 } }),
  "A5-POSTCARD": mm({ width: 210, height: 148, minPages: 2, maxPages: 2,
    address: { ...base("UK").address, page: "Page 2", x: 110, y: 60, w: 85, h: 40 },
    ppi: { name: "UK second class", page: "Page 2", x: 165, y: 10, w: 35, h: 20 },
    clears: [{ page: "Page 2", x: 105, y: 5, w: 100, h: 138 }],
    barcode: { on: true, x: 110, y: 105, w: 60, h: 6, content: "Mail item ID", length: 20 },
    layup: { sheetW: 450, sheetH: 320, across: 2, down: 2, duplex: true, overlap: 0, margin: 5 } }),
  "C5-PLUS": mm({ width: 210, height: 297, minPages: 2, maxPages: 2, envelope: "C5 plain", insert: "A5 postcard",
    address: { ...base("UK").address, page: "Envelope", x: 100, y: 60, w: 100, h: 45 },
    ppi: { name: "UK second class", page: "Envelope", x: 185, y: 10, w: 35, h: 20 },
    folds: [{ dir: "Horizontal", at: 148.5 }],
    barcode: { on: true, x: 100, y: 108, w: 60, h: 6, content: "Mail item ID", length: 20 },
    layup: { sheetW: 450, sheetH: 640, across: 2, down: 2, duplex: true, overlap: 0, margin: 5 } }),
  "US-LETTER": inch({ width: 8.5, height: 11, minPages: 1, maxPages: 6, envelope: "#10 window",
    address: { ...base("US").address, page: "Page 1", x: 0.75, y: 2, w: 4, h: 1.125 },
    returnAddress: { ...base("US").returnAddress, on: true, page: "Page 1", x: 0.75, y: 0.6, w: 3, h: 0.6, text: "PO Box 456, Denver CO 80202" },
    ppi: { name: "USPS First Class", page: "Page 1", x: 6.75, y: 0.5, w: 1.25, h: 0.75 },
    folds: [{ dir: "Horizontal", at: 3.67 }, { dir: "Horizontal", at: 7.33 }],
    highlights: [{ label: "Envelope window", page: "Page 1", x: 0.75, y: 1.9, w: 4.5, h: 1.3 }],
    clears: [{ page: "Page 1", x: 0.5, y: 1.75, w: 4.75, h: 1.6 }],
    barcode: { on: true, x: 0.75, y: 3.2, w: 2.5, h: 0.25, content: "Mail item ID", length: 20 },
    layup: { sheetW: 12, sheetH: 18, across: 1, down: 1, duplex: true, overlap: 0, margin: 0.25 } }),
};

export const fullSpecFor = (code, region) => FULL_SPECS[code] ? JSON.parse(JSON.stringify(FULL_SPECS[code])) : base(region);

export const DEMO_FULL = {
  UK: { code: "C5-PLUS-DL-INSERT", name: "C5 envelope – A4 letter folded with DL leaflet insert", region: "UK", copyFrom: "C5-PLUS",
    spec: mm({ ...JSON.parse(JSON.stringify(FULL_SPECS["C5-PLUS"])), insert: "DL leaflet",
      clears: [{ page: "Envelope", x: 95, y: 55, w: 110, h: 60 }],
      highlights: [{ label: "Insert fold edge", page: "Page 1", x: 0, y: 140, w: 210, h: 17 }],
      returnAddress: { ...base("UK").returnAddress, on: true, page: "Envelope", x: 10, y: 10, w: 80, h: 12, text: "If undelivered, return to: PO Box 123, Bristol BS1 1AA" } }) },
  US: { code: "US-9X12-FLAT-BROCHURE", name: "9x12 flat envelope – 4-page brochure", region: "US", copyFrom: "US-LETTER",
    spec: inch({ width: 8.5, height: 11, minPages: 4, maxPages: 4, envelope: "9x12 flat", forceClass: "USPS First Class flat",
      address: { ...base("US").address, page: "Envelope", x: 4.5, y: 4, w: 4, h: 1.5 },
      returnAddress: { ...base("US").returnAddress, on: true, page: "Envelope", x: 0.5, y: 0.5, w: 3, h: 0.75, text: "PO Box 456, Denver CO 80202" },
      ppi: { name: "USPS First Class flat", page: "Envelope", x: 10, y: 0.5, w: 1.5, h: 1 },
      clears: [{ page: "Envelope", x: 4.25, y: 3.75, w: 4.5, h: 2 }],
      barcode: { on: true, x: 4.5, y: 5.6, w: 3, h: 0.3, content: "Mail item ID", length: 20 },
      layup: { sheetW: 12, sheetH: 18, across: 1, down: 1, duplex: true, overlap: 0, margin: 0.25 } }) },
};
