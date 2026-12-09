import { useState, useEffect } from 'react';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnDemo, Card, Field, Input, Select, Textarea, Notice, Breadcrumb, pruneErrors, GatedButton, scrollToFirstError,
} from './ui';
import { OPTIONS, STANDARD_CLASS } from './data';
import { PAGE_OPTIONS, ADDRESS_FIELDS, SAMPLE_RECIPIENT, COUNTRIES, presetsFor, renderAddress, FONTS, ENVELOPE_SIZE, fullSpecFor, DEMO_FULL } from './formatSpec';

const SUPPLIER_FOLDER = { UK: "UK mailing house", US: "US print partner", CA: "US print partner" };
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---- Small building blocks ----
const Num = ({ value, onChange, suffix, invalid }) => (
  <div className="relative">
    <Input type="number" step="any" value={value} onChange={e => onChange(e.target.value === "" ? "" : Number(e.target.value))} invalid={invalid} className="pr-10" />
    {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-d-fg-3">{suffix}</span>}
  </div>
);
const Toggle = ({ on, onChange, label }) => (
  <label className="inline-flex items-center gap-2.5 text-sm text-d-fg cursor-pointer select-none">
    <span onClick={() => onChange(!on)} className={`w-9 h-5 rounded-full relative transition-colors ${on ? "bg-indigo" : "bg-d-card-2 border border-d-border-2"}`}>
      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
    <span onClick={() => onChange(!on)}>{label}</span>
  </label>
);

// Collapsible section with a one-line summary when closed
const Section = ({ id, title, summary, open, setOpen, children, tone }) => (
  <div className="bg-d-card border border-d-border rounded-xl overflow-hidden">
    <button onClick={() => setOpen(open === id ? null : id)} className="w-full flex items-center gap-3 px-6 py-4 bg-transparent border-none cursor-pointer text-left font-sans">
      <span className={`text-d-fg-3 transition-transform ${open === id ? "rotate-90" : ""}`}><Icon d="M9 6l6 6-6 6" size={14} /></span>
      <span className="text-base font-semibold text-d-fg">{title}</span>
      <span className={`ml-auto text-xs truncate max-w-[55%] ${tone === "warn" ? "text-d-orange-fg" : "text-d-fg-3"}`}>{summary}</span>
    </button>
    {open === id && <div className="px-6 pb-6 pt-1 border-t border-d-border">{children}</div>}
  </div>
);

// Page + position + size, shared by address, return address, PPI, barcode and zones
const Box = ({ v, set, unit, pages, withPage = true, errors = {} }) => (
  <div className={`grid gap-4 ${withPage ? "grid-cols-5" : "grid-cols-4"}`}>
    {withPage && <Field label="Page"><Select value={v.page} onChange={e => set({ ...v, page: e.target.value })}>{pages.map(p => <option key={p}>{p}</option>)}</Select></Field>}
    <Field label="From left" error={errors.x}><Num value={v.x} onChange={x => set({ ...v, x })} suffix={unit} invalid={!!errors.x} /></Field>
    <Field label="From top" error={errors.y}><Num value={v.y} onChange={y => set({ ...v, y })} suffix={unit} invalid={!!errors.y} /></Field>
    <Field label="Width" error={errors.w}><Num value={v.w} onChange={w => set({ ...v, w })} suffix={unit} invalid={!!errors.w} /></Field>
    <Field label="Height" error={errors.h}><Num value={v.h} onChange={h => set({ ...v, h })} suffix={unit} invalid={!!errors.h} /></Field>
  </div>
);

// A list you can add to and remove from (fold lines, highlighted zones, clear zones)
const ListEditor = ({ items, onChange, addLabel, blank, render, empty }) => (
  <div className="flex flex-col gap-3">
    {items.length === 0 && <div className="text-sm text-d-fg-3">{empty}</div>}
    {items.map((it, i) => (
      <div key={i} className="flex items-end gap-3 bg-d-bg-2 border border-d-border-2 rounded-lg p-3">
        <div className="flex-1">{render(it, (n) => onChange(items.map((x, j) => j === i ? n : x)), i)}</div>
        <button className={`${btnSecondary} py-2`} onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button>
      </div>
    ))}
    <button className={`${btnSecondary} w-fit`} onClick={() => onChange([...items, clone(blank)])}><Icon d={ICONS.plus} /> {addLabel}</button>
  </div>
);

// Address format: one of V1's presets, or Custom to edit the template line by line (Tom H, 9 Dec)
const AddressFormat = ({ value, onChange, country }) => {
  const list = presetsFor(country);
  const isPreset = list.some(p => p.tpl === value);
  const [custom, setCustom] = useState(!isPreset);
  const family = list === presetsFor("United States") ? "US" : "GB";
  const sample = family === "US" ? SAMPLE_RECIPIENT.US : country === "Ireland" ? SAMPLE_RECIPIENT.IE : SAMPLE_RECIPIENT.GB;
  const insert = (field) => onChange(value.endsWith("\n") || value === "" ? value + `{${field}}` : value + ` {${field}}`);
  return (
    <div className="grid grid-cols-[1fr_220px] gap-4 items-start">
      <div className="flex flex-col gap-2.5">
        <Select value={custom ? "__custom" : value} onChange={e => {
          if (e.target.value === "__custom") setCustom(true);
          else { setCustom(false); onChange(e.target.value); }
        }}>
          {list.map(p => <option key={p.label} value={p.tpl}>{p.label}</option>)}
          <option value="__custom">Custom…</option>
        </Select>
        {custom && (<>
          <Textarea rows={8} value={value} onChange={e => onChange(e.target.value)} className="font-mono text-[13px]" />
          <div className="flex flex-wrap gap-1.5">
            {ADDRESS_FIELDS[family].map(k => (
              <button key={k} onClick={() => insert(k)} className="bg-d-card-2 border border-d-border-2 rounded-md px-2 py-0.5 text-[11px] font-mono text-d-fg-2 cursor-pointer hover:text-d-fg">{`{${k}}`}</button>
            ))}
          </div>
          <div className="text-xs text-d-fg-3">One line per row. Click a field to add it to the last line. Write <code className="font-mono">{"{UC:city}"}</code> to print a field in capitals. Empty lines are left out.</div>
        </>)}
      </div>
      <div className="bg-white text-[#1A1A1A] rounded-md border border-d-border-2 px-3 py-2.5 text-[12px] leading-snug min-h-[96px]">
        <div className="text-[10px] uppercase tracking-wide text-[#8A8A8A] mb-1">Preview</div>
        {renderAddress(value, sample).map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
};

// ---- Preview: one page at a time, plus the layup sheet ----
const PagePreview = ({ spec, page }) => {
  const env = page === "Envelope" ? ENVELOPE_SIZE[spec.envelope] : null;
  const W = env ? env[0] : Number(spec.width) || 0, H = env ? env[1] : Number(spec.height) || 0;
  if (!(W > 0 && H > 0)) return <div className="aspect-[3/4] rounded-md bg-d-bg-2 border border-dashed border-d-border-2 flex items-center justify-center text-xs text-d-fg-4 text-center px-6">Enter a width and height to see a preview</div>;
  const scale = 250 / Math.max(W, H), pw = W * scale, ph = H * scale;
  const r = (b) => b && b.page === page && Number(b.w) > 0 && Number(b.h) > 0 ? { x: 1 + b.x * scale, y: 1 + b.y * scale, w: b.w * scale, h: b.h * scale } : null;
  const boxes = [
    ...spec.clears.map(z => ({ b: r(z), fill: "rgba(232,67,42,0.12)", stroke: "#E8432A", label: "Clear" })),
    ...spec.highlights.map(z => ({ b: r(z), fill: "rgba(252,185,29,0.18)", stroke: "#FCB91D", label: z.label || "Highlight" })),
    { b: r(spec.address), fill: "rgba(65,93,229,0.2)", stroke: "#415DE5", label: "Address" },
    spec.returnAddress.on && { b: r(spec.returnAddress), fill: "rgba(142,142,147,0.2)", stroke: "#5C5C63", label: "Return" },
    { b: r(spec.ppi), fill: "rgba(2,182,128,0.18)", stroke: "#02B680", label: "PPI" },
    spec.barcode.on && { b: r({ ...spec.barcode, page: spec.address.page }), fill: "rgba(0,0,0,0.25)", stroke: "#1A1A1A", label: "Barcode" },
  ].filter(x => x && x.b);
  return (
    <svg width={pw + 2} height={ph + 2} className="block mx-auto">
      <rect x="1" y="1" width={pw} height={ph} fill="#F5F5F6" stroke="#5C5C63" />
      {page !== "Envelope" && spec.folds.map((f, i) => f.dir === "Horizontal"
        ? <line key={i} x1="1" x2={pw + 1} y1={1 + f.at * scale} y2={1 + f.at * scale} stroke="#8E8E93" strokeDasharray="5 4" />
        : <line key={i} y1="1" y2={ph + 1} x1={1 + f.at * scale} x2={1 + f.at * scale} stroke="#8E8E93" strokeDasharray="5 4" />)}
      {boxes.map((x, i) => (
        <g key={i}>
          <rect x={x.b.x} y={x.b.y} width={x.b.w} height={x.b.h} fill={x.fill} stroke={x.stroke} strokeDasharray="4 3" />
          <text x={x.b.x + 4} y={x.b.y + 11} fontSize="9" fill={x.stroke} fontFamily="Poppins">{x.label}</text>
        </g>
      ))}
    </svg>
  );
};

const LayupPreview = ({ spec }) => {
  const L = spec.layup, SW = Number(L.sheetW) || 0, SH = Number(L.sheetH) || 0;
  const W = Number(spec.width) || 0, H = Number(spec.height) || 0;
  if (!(SW > 0 && SH > 0 && W > 0 && H > 0)) return <div className="text-xs text-d-fg-4 text-center py-6">Enter the sheet size to see the layup</div>;
  const scale = 250 / Math.max(SW, SH), m = Number(L.margin) || 0, ov = Number(L.overlap) || 0;
  const items = [];
  for (let r = 0; r < (Number(L.down) || 1); r++) for (let c = 0; c < (Number(L.across) || 1); c++)
    items.push({ x: m + c * (W - ov), y: m + r * (H - ov) });
  const fits = items.every(it => it.x + W <= SW - m + 0.001 && it.y + H <= SH - m + 0.001);
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={SW * scale + 2} height={SH * scale + 2}>
        <rect x="1" y="1" width={SW * scale} height={SH * scale} fill="#2A2A30" stroke="#5C5C63" />
        <rect x={1 + m * scale} y={1 + m * scale} width={(SW - 2 * m) * scale} height={(SH - 2 * m) * scale} fill="none" stroke="#5C5C63" strokeDasharray="3 3" />
        {items.map((it, i) => <rect key={i} x={1 + it.x * scale} y={1 + it.y * scale} width={W * scale} height={H * scale} fill={fits ? "rgba(245,245,246,0.9)" : "rgba(248,113,113,0.6)"} stroke="#415DE5" />)}
      </svg>
      <div className={`text-xs ${fits ? "text-d-fg-3" : "text-d-red-fg"}`}>{items.length} per sheet{L.duplex ? " · duplex" : " · single-sided"}{fits ? "" : " · doesn't fit the sheet"}</div>
    </div>
  );
};

// ---- The form ----
export function NewFormat({ formats, defaultRegion, returnToCampaign, onCancel, onPublished, onToast }) {
  const region0 = defaultRegion || "UK";
  const [f, setF] = useState({ code: "", name: "", region: region0, copyFrom: "", spec: fullSpecFor("", region0), newPpi: "" });
  const [open, setOpen] = useState("basics");
  const [mode, setMode] = useState("form"); // form | json
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState(null);
  const [previewPage, setPreviewPage] = useState("Page 1");
  const [previewTab, setPreviewTab] = useState("page"); // page | layup
  const [stage, setStage] = useState("draft");
  const [errors, setErrors] = useState({});

  const sp = f.spec, unit = sp.unit, pages = PAGE_OPTIONS(sp.maxPages);
  const setSpec = (patch) => setF(x => ({ ...x, spec: { ...x.spec, ...patch } }));
  const regionKey = f.region === "UK" ? "GB" : f.region;
  const standardName = STANDARD_CLASS[f.region] || "standard";

  const load = (spec) => { setF(x => ({ ...x, spec })); setPreviewPage(spec.address.page || "Page 1"); };
  const copyFrom = (code) => { setF(x => ({ ...x, copyFrom: code })); if (code) load(fullSpecFor(code, f.region)); };
  const changeRegion = (r) => { setF(x => ({ ...x, region: r, copyFrom: "" })); load(fullSpecFor("", r)); };
  const fillDemo = () => { const d = DEMO_FULL[region0] || DEMO_FULL.UK; setErrors({}); setF({ ...clone(d), newPpi: "" }); setPreviewPage(d.spec.address.page); if (mode === "json") setJsonText(JSON.stringify({ name: d.code, ...d.spec }, null, 2)); };

  // Edit as JSON: the same settings, for staff used to V1 and for precise control
  const toJson = () => { setJsonText(JSON.stringify({ name: f.code || "NEW-FORMAT", ...sp }, null, 2)); setJsonError(null); setMode("json"); };
  const onJson = (text) => {
    setJsonText(text);
    try { const { name, ...rest } = JSON.parse(text); setJsonError(null); setF(x => ({ ...x, spec: { ...x.spec, ...rest } })); }
    catch (e) { setJsonError(e.message); }
  };

  const validate = () => {
    const e = {};
    if (!/^[A-Z0-9-]+$/.test(f.code)) e.code = "Use capital letters, numbers and dashes, e.g. US-9X12-FLAT.";
    else if (formats.some(x => x.code === f.code)) e.code = "A format with this code already exists.";
    if (!f.name.trim()) e.name = "Enter a name staff will recognise.";
    if (!(sp.width > 0)) e.width = "Required";
    if (!(sp.height > 0)) e.height = "Required";
    if (!(sp.minPages > 0) || !(sp.maxPages >= sp.minPages)) e.pages = "Maximum must be at least the minimum.";
    const a = {}; ["x", "y", "w", "h"].forEach(k => { if (sp.address[k] === "") a[k] = "Required"; }); if (Object.keys(a).length) e.address = a;
    if (!sp.ppi.name && !f.newPpi) e.ppi = "Choose a postage impression, or upload a new one.";
    if (mode === "json" && jsonError) e.json = "Fix the JSON first.";
    return e;
  };
  // Clear a field's error as soon as it's fixed
  useEffect(() => {
    if (!Object.keys(errors).length) return;
    const kept = pruneErrors(errors, validate());
    if (JSON.stringify(kept) !== JSON.stringify(errors)) setErrors(kept);
  }, [f, jsonError, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const FMT_LABEL = { code: "a code", name: "a name", width: "the width", height: "the height", pages: "valid page counts", address: "the address position", ppi: "a PPI", json: "valid JSON" };
  const fmtMissing = Object.keys(validate()).map(k => FMT_LABEL[k] || k);
  const check = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) scrollToFirstError();
    if (e.width || e.height || e.pages || e.code || e.name) setOpen("basics");
    else if (e.address) setOpen("address");
    else if (e.ppi) setOpen("ppi");
    return Object.keys(e).length === 0;
  };

  const steps = [
    { id: "published-default", label: "1. Make available for testing", hint: "Staff can use it in the Designer and the Bulk Mailer steps. Customers can't see it." },
    { id: "tested", label: "2. Create a test Bulk Mailer", hint: "A dummy Bulk Mailer on the new format, to check the layout and address area." },
    { id: "published-build", label: `3. Send to ${SUPPLIER_FOLDER[f.region]} for production`, hint: "Copies it to the supplier's production system and test-builds it, so it can be printed." },
  ];
  const order = ["draft", ...steps.map(s => s.id)];
  const reached = (id) => order.indexOf(stage) >= order.indexOf(id);
  const dim = (v) => (v === "" || v == null ? "?" : v);

  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[{ label: "Format Templates", onClick: onCancel }, { label: "Create" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">New format</h1>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">Formats aren't tied to one customer. New formats are staff only until they're made available to customers.</p>
        </div>
        <button className={btnDemo} onClick={fillDemo}>Fill form (demo)</button>
      </div>

      {returnToCampaign && <div className="max-w-6xl mb-5"><Notice tone="indigo" icon={ICONS.arrow}>You came here from a new Bulk Mailer or template. Once the format has been sent for production, you'll go back with it selected.</Notice></div>}

      <div className="grid grid-cols-[1fr_340px] gap-6 items-start max-w-6xl">
        <div className="flex flex-col gap-4">
          {/* Identity, always visible */}
          <Card>
            <div className="grid grid-cols-6 gap-4">
              <Field label="Code" required error={errors.code} className="col-span-2"><Input value={f.code} onChange={e => setF(x => ({ ...x, code: e.target.value }))} invalid={!!errors.code} placeholder="e.g. US-9X12-FLAT-BROCHURE" className="font-mono" /></Field>
              <Field label="Name" required error={errors.name} className="col-span-2"><Input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} invalid={!!errors.name} placeholder="What staff see in the format list" /></Field>
              <Field label="Region" required><Select value={f.region} onChange={e => changeRegion(e.target.value)}>{["UK", "US", "CA"].map(r => <option key={r}>{r}</option>)}</Select></Field>
              <Field label="Copy settings from"><Select value={f.copyFrom} onChange={e => copyFrom(e.target.value)}><option value="">None</option>{formats.filter(x => x.region === f.region).map(x => <option key={x.code}>{x.code}</option>)}</Select></Field>
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-d-border">
              <div className="flex gap-1 bg-d-bg-2 border border-d-border-2 rounded-lg p-1">
                {[["form", "Form"], ["json", "Edit as JSON"]].map(([id, l]) => (
                  <button key={id} onClick={() => id === "json" ? toJson() : setMode("form")} className={`px-3 py-1.5 rounded-md text-xs font-semibold font-sans border-none cursor-pointer ${mode === id ? "bg-d-card-2 text-d-fg" : "bg-transparent text-d-fg-3 hover:text-d-fg"}`}>{l}</button>
                ))}
              </div>
              <span className="text-xs text-d-fg-3">{mode === "form" ? "Prefer JSON, as in the V1 admin? Switch to Edit as JSON. Both stay in step." : "The same settings as the form. Changes here update the form and preview."}</span>
            </div>
          </Card>

          {mode === "json" ? (
            <Card title="Format JSON">
              <Field error={jsonError ? `Invalid JSON: ${jsonError}` : errors.json} hint="For precise control, or anything the form doesn't cover.">
                <Textarea rows={Math.min(40, jsonText.split("\n").length + 1)} value={jsonText} onChange={e => onJson(e.target.value)} spellCheck={false} invalid={!!jsonError} className="font-mono text-[12.5px] leading-[20px]" />
              </Field>
              {!jsonError && <div className="mt-2 text-xs text-d-green-fg inline-flex items-center gap-1"><Icon d={ICONS.check} size={12} stroke={3} /> Valid JSON. The preview is up to date.</div>}
            </Card>
          ) : (
            <>
              <Section id="basics" title="1. Size and pages" open={open} setOpen={setOpen} tone={errors.width || errors.pages ? "warn" : null}
                summary={`${dim(sp.width)} × ${dim(sp.height)} ${unit} · bleed ${dim(sp.bleed)} · ${sp.minPages}–${sp.maxPages} pages${sp.envelope !== "None" ? ` · ${sp.envelope}` : ""}${sp.forceClass ? ` · always ${sp.forceClass === "first" ? "first class" : "standard class"}` : ""}`}>
                <div className="grid grid-cols-4 gap-4 mt-4">
                  <Field label="Units"><Select value={unit} onChange={e => setSpec({ unit: e.target.value })}><option value="mm">Millimetres</option><option value="in">Inches</option></Select></Field>
                  <Field label="Width" required error={errors.width}><Num value={sp.width} onChange={v => setSpec({ width: v })} suffix={unit} invalid={!!errors.width} /></Field>
                  <Field label="Height" required error={errors.height}><Num value={sp.height} onChange={v => setSpec({ height: v })} suffix={unit} invalid={!!errors.height} /></Field>
                  <Field label="Bleed" hint="Artwork past the edge."><Num value={sp.bleed} onChange={v => setSpec({ bleed: v })} suffix={unit} /></Field>
                  <Field label="Minimum pages" error={errors.pages}><Num value={sp.minPages} onChange={v => setSpec({ minPages: v })} invalid={!!errors.pages} /></Field>
                  <Field label="Maximum pages"><Num value={sp.maxPages} onChange={v => setSpec({ maxPages: v })} invalid={!!errors.pages} /></Field>
                  <Field label="Envelope"><Select value={sp.envelope} onChange={e => setSpec({ envelope: e.target.value })}>{OPTIONS.envelope[f.region].map(o => <option key={o}>{o}</option>)}</Select></Field>
                  <Field label="Insert"><Select value={sp.insert} onChange={e => setSpec({ insert: e.target.value })}>{OPTIONS.insert[f.region].map(o => <option key={o}>{o}</option>)}</Select></Field>
                  <Field label="Postage class" className="col-span-2" hint="By default the customer can add First class; without it, it goes at standard class.">
                    <Select value={sp.forceClass} onChange={e => setSpec({ forceClass: e.target.value })}>
                      <option value="">Customer chooses</option>
                      <option value="first">Always first class</option>
                      <option value="standard">Always standard class ({standardName})</option>
                    </Select>
                  </Field>
                </div>
              </Section>

              <Section id="address" title="2. Address" open={open} setOpen={setOpen} tone={errors.address ? "warn" : null}
                summary={`${sp.address.page} · ${dim(sp.address.x)}, ${dim(sp.address.y)} · ${dim(sp.address.w)} × ${dim(sp.address.h)} ${unit}`}>
                <div className="flex flex-col gap-4 mt-4">
                  <Box v={sp.address} set={(v) => setSpec({ address: v })} unit={unit} pages={pages} errors={errors.address} />
                  <Field label="Address format" hint="Used for every recipient, unless a country below has its own format.">
                    <AddressFormat key={`default-${f.region}`} value={sp.address.format} country={regionKey} onChange={(format) => setSpec({ address: { ...sp.address, format } })} />
                  </Field>
                  <div>
                    <div className="text-sm font-medium text-d-fg mb-1">Country-specific formats</div>
                    <div className="text-xs text-d-fg-3 mb-3">Only add one if a country needs a different layout, for example Irish addresses.</div>
                    <ListEditor items={sp.address.countryFormats} onChange={(countryFormats) => setSpec({ address: { ...sp.address, countryFormats } })}
                      addLabel="Add a format for a specific country" empty="None. Every recipient gets the format above."
                      blank={(() => { const c = COUNTRIES.find(x => !sp.address.countryFormats.some(y => y.country === x)) || "Ireland"; return { country: c, format: presetsFor(c)[0].tpl }; })()}
                      render={(it, set, i) => (
                        <div className="flex flex-col gap-3">
                          <Field label="Country">
                            <Select value={it.country} onChange={e => set({ country: e.target.value, format: presetsFor(e.target.value)[0].tpl })}>
                              {COUNTRIES.filter(c => c === it.country || !sp.address.countryFormats.some(x => x.country === c)).map(c => <option key={c}>{c}</option>)}
                            </Select>
                          </Field>
                          <AddressFormat key={`${i}-${it.country}`} value={it.format} country={it.country} onChange={(format) => set({ ...it, format })} />
                        </div>
                      )} />
                  </div>
                </div>
              </Section>

              <Section id="return" title="3. Return address" open={open} setOpen={setOpen}
                summary={sp.returnAddress.on ? `${sp.returnAddress.page} · ${sp.returnAddress.font} ${sp.returnAddress.size}pt` : "None"}>
                <div className="flex flex-col gap-4 mt-4">
                  <Toggle on={sp.returnAddress.on} onChange={(on) => setSpec({ returnAddress: { ...sp.returnAddress, on } })} label="Print a return address" />
                  {sp.returnAddress.on && (<>
                    <Box v={sp.returnAddress} set={(v) => setSpec({ returnAddress: v })} unit={unit} pages={pages} />
                    <div className="grid grid-cols-5 gap-4">
                      <Field label="Font"><Select value={sp.returnAddress.font} onChange={e => setSpec({ returnAddress: { ...sp.returnAddress, font: e.target.value } })}>{FONTS.map(o => <option key={o}>{o}</option>)}</Select></Field>
                      <Field label="Text size"><Num value={sp.returnAddress.size} onChange={v => setSpec({ returnAddress: { ...sp.returnAddress, size: v } })} suffix="pt" /></Field>
                      <Field label="Line height"><Num value={sp.returnAddress.lineHeight} onChange={v => setSpec({ returnAddress: { ...sp.returnAddress, lineHeight: v } })} /></Field>
                      <Field label="Colour">
                        <div className="flex gap-2 items-center"><input type="color" value={sp.returnAddress.colour} onChange={e => setSpec({ returnAddress: { ...sp.returnAddress, colour: e.target.value } })} className="w-10 h-10 rounded border border-d-border-2 bg-transparent" /><code className="text-xs text-d-fg-3">{sp.returnAddress.colour}</code></div>
                      </Field>
                      <Field label="Align"><Select value={sp.returnAddress.align} onChange={e => setSpec({ returnAddress: { ...sp.returnAddress, align: e.target.value } })}>{["Left", "Centre", "Right"].map(o => <option key={o}>{o}</option>)}</Select></Field>
                    </div>
                    <Field label="Default return address" hint="Used unless the customer sets their own."><Textarea rows={2} value={sp.returnAddress.text} onChange={e => setSpec({ returnAddress: { ...sp.returnAddress, text: e.target.value } })} /></Field>
                  </>)}
                </div>
              </Section>

              <Section id="ppi" title="4. Postage impression (PPI)" open={open} setOpen={setOpen} tone={errors.ppi ? "warn" : null}
                summary={f.newPpi ? `New: ${f.newPpi}` : sp.ppi.name ? `${sp.ppi.name} · ${sp.ppi.page}` : "Not chosen"}>
                <div className="flex flex-col gap-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Which PPI" error={errors.ppi}>
                      <Select value={f.newPpi ? "" : sp.ppi.name} disabled={!!f.newPpi} invalid={!!errors.ppi} onChange={e => setSpec({ ppi: { ...sp.ppi, name: e.target.value } })}>
                        <option value="">Choose…</option>{OPTIONS.ppi[f.region].map(o => <option key={o}>{o}</option>)}
                      </Select>
                    </Field>
                    <Field label="Or upload a new PPI" hint="Only if this format needs one we don't have.">
                      {f.newPpi
                        ? <div className="flex items-center gap-3 text-sm py-1.5"><Icon d={ICONS.file} /> {f.newPpi} <button className={btnSecondary} onClick={() => setF(x => ({ ...x, newPpi: "" }))}>Remove</button></div>
                        : <label className={`${btnSecondary} w-fit`}><Icon d={ICONS.upload} /> Upload PPI<input type="file" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) setF(x => ({ ...x, newPpi: file.name })); }} /></label>}
                    </Field>
                  </div>
                  <Box v={sp.ppi} set={(v) => setSpec({ ppi: v })} unit={unit} pages={pages} />
                </div>
              </Section>

              <Section id="zones" title="5. Fold lines and zones" open={open} setOpen={setOpen}
                summary={`${sp.folds.length} fold line${sp.folds.length === 1 ? "" : "s"} · ${sp.highlights.length} highlighted · ${sp.clears.length} clear`}>
                <div className="flex flex-col gap-6 mt-4">
                  <div>
                    <div className="text-sm font-semibold text-d-fg mb-1">Fold lines</div>
                    <div className="text-xs text-d-fg-3 mb-3">Where the item is folded. Shown as dashed lines in the Designer.</div>
                    <ListEditor items={sp.folds} onChange={(folds) => setSpec({ folds })} addLabel="Add fold line" empty="No fold lines." blank={{ dir: "Horizontal", at: "" }}
                      render={(it, set) => (
                        <div className="grid grid-cols-2 gap-4">
                          <Field label="Direction"><Select value={it.dir} onChange={e => set({ ...it, dir: e.target.value })}><option>Horizontal</option><option>Vertical</option></Select></Field>
                          <Field label={it.dir === "Horizontal" ? "From top" : "From left"}><Num value={it.at} onChange={at => set({ ...it, at })} suffix={unit} /></Field>
                        </div>
                      )} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-d-fg mb-1">Highlighted zones</div>
                    <div className="text-xs text-d-fg-3 mb-3">Shown to customers in the Designer, e.g. the XL envelope window.</div>
                    <ListEditor items={sp.highlights} onChange={(highlights) => setSpec({ highlights })} addLabel="Add highlighted zone" empty="No highlighted zones." blank={{ label: "", page: "Page 1", x: "", y: "", w: "", h: "" }}
                      render={(it, set) => (
                        <div className="flex flex-col gap-3">
                          <Field label="Label"><Input value={it.label} onChange={e => set({ ...it, label: e.target.value })} placeholder="e.g. Envelope window" /></Field>
                          <Box v={it} set={set} unit={unit} pages={pages} />
                        </div>
                      )} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-d-fg mb-1">Clear zones</div>
                    <div className="text-xs text-d-fg-3 mb-3">Areas the customer's artwork can't cover, e.g. around the address or barcode. Add as many as you need.</div>
                    <ListEditor items={sp.clears} onChange={(clears) => setSpec({ clears })} addLabel="Add clear zone" empty="No clear zones." blank={{ page: "Page 1", x: "", y: "", w: "", h: "" }}
                      render={(it, set) => <Box v={it} set={set} unit={unit} pages={pages} />} />
                  </div>
                </div>
              </Section>

              <Section id="barcode" title="6. Integrity barcode" open={open} setOpen={setOpen}
                summary={sp.barcode.on ? `${sp.barcode.content} · ${sp.barcode.length} characters` : "None"}>
                <div className="flex flex-col gap-4 mt-4">
                  <Toggle on={sp.barcode.on} onChange={(on) => setSpec({ barcode: { ...sp.barcode, on } })} label="Print an integrity barcode" />
                  {sp.barcode.on && (<>
                    <Box v={sp.barcode} set={(v) => setSpec({ barcode: v })} unit={unit} pages={pages} withPage={false} />
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="What the code contains"><Select value={sp.barcode.content} onChange={e => setSpec({ barcode: { ...sp.barcode, content: e.target.value } })}>{["Mail item ID", "Mail item ID + page number", "Bulk Mailer ID + recipient number"].map(o => <option key={o}>{o}</option>)}</Select></Field>
                      <Field label="Code length"><Num value={sp.barcode.length} onChange={v => setSpec({ barcode: { ...sp.barcode, length: v } })} suffix="chars" /></Field>
                    </div>
                    <div className="text-xs text-d-fg-3">Printed on the same page as the address.</div>
                  </>)}
                </div>
              </Section>

              <Section id="layup" title="7. Layup (production)" open={open} setOpen={setOpen}
                summary={sp.layup.sheetW ? `${sp.layup.across} × ${sp.layup.down} on ${sp.layup.sheetW} × ${sp.layup.sheetH} ${unit} · ${sp.layup.duplex ? "duplex" : "single-sided"}` : "Not set"}>
                <div className="flex flex-col gap-4 mt-4">
                  <div className="text-xs text-d-fg-3">How items are arranged on the print sheet. Usually set once by production for each supplier.</div>
                  <div className="grid grid-cols-4 gap-4">
                    <Field label="Sheet width"><Num value={sp.layup.sheetW} onChange={v => setSpec({ layup: { ...sp.layup, sheetW: v } })} suffix={unit} /></Field>
                    <Field label="Sheet height"><Num value={sp.layup.sheetH} onChange={v => setSpec({ layup: { ...sp.layup, sheetH: v } })} suffix={unit} /></Field>
                    <Field label="Items across"><Num value={sp.layup.across} onChange={v => setSpec({ layup: { ...sp.layup, across: v } })} /></Field>
                    <Field label="Items down"><Num value={sp.layup.down} onChange={v => setSpec({ layup: { ...sp.layup, down: v } })} /></Field>
                    <Field label="Overlap"><Num value={sp.layup.overlap} onChange={v => setSpec({ layup: { ...sp.layup, overlap: v } })} suffix={unit} /></Field>
                    <Field label="Margins"><Num value={sp.layup.margin} onChange={v => setSpec({ layup: { ...sp.layup, margin: v } })} suffix={unit} /></Field>
                    <Field label="Printing" className="col-span-2"><Select value={sp.layup.duplex ? "Duplex" : "Single-sided"} onChange={e => setSpec({ layup: { ...sp.layup, duplex: e.target.value === "Duplex" } })}><option>Duplex</option><option>Single-sided</option></Select></Field>
                  </div>
                </div>
              </Section>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 sticky top-16">
          <Card>
            <div className="flex gap-1 bg-d-bg-2 border border-d-border-2 rounded-lg p-1 mb-4">
              {[["page", "Page"], ["layup", "Layup sheet"]].map(([id, l]) => (
                <button key={id} onClick={() => setPreviewTab(id)} className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold font-sans border-none cursor-pointer ${previewTab === id ? "bg-d-card-2 text-d-fg" : "bg-transparent text-d-fg-3 hover:text-d-fg"}`}>{l}</button>
              ))}
            </div>
            {previewTab === "page" ? (
              <>
                <Select value={previewPage} onChange={e => setPreviewPage(e.target.value)}>{pages.map(p => <option key={p}>{p}</option>)}</Select>
                <div className="mt-4"><PagePreview spec={sp} page={previewPage} /></div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-[11px] text-d-fg-3 justify-center">
                  {[["#415DE5", "Address"], ["#5C5C63", "Return"], ["#02B680", "PPI"], ["#1A1A1A", "Barcode"], ["#FCB91D", "Highlight"], ["#E8432A", "Clear"]].map(([c, l]) => <span key={l} className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm border border-white/40" style={{ background: c }} />{l}</span>)}
                </div>
              </>
            ) : <LayupPreview spec={sp} />}
          </Card>
          <Card title="Make it available">
            <ol className="m-0 p-0 list-none flex flex-col gap-3 mb-5">
              {steps.map(s => (
                <li key={s.id} className="flex items-start gap-3 text-sm">
                  <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full inline-flex items-center justify-center ${reached(s.id) ? "bg-green text-white" : "bg-d-card-2 text-d-fg-4"}`}>{reached(s.id) ? <Icon d={ICONS.check} size={11} stroke={3} /> : null}</span>
                  <span><span className={`block ${reached(s.id) ? "text-d-fg" : "text-d-fg-2"}`}>{s.label}</span><span className="block text-xs text-d-fg-3 mt-0.5">{s.hint}</span></span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-2.5">
              {stage === "draft" && (
                <div className="flex flex-col gap-1.5">
                  <GatedButton missing={[]} readyClass={fmtMissing.length ? `${btnPrimary} opacity-50` : btnPrimary} onClick={() => { if (check()) { setStage("published-default"); onToast(`${f.code} is ready to test`); } }}>Make available for testing</GatedButton>
                  {fmtMissing.length > 0 && <span className="text-xs text-d-fg-3">Still needed: {fmtMissing.join(", ")}</span>}
                </div>
              )}
              {stage === "published-default" && <button className={btnPrimary} onClick={() => { setStage("tested"); onToast(`Test Bulk Mailer built on ${f.code}: no problems found`); }}><Icon d={ICONS.flask} /> Create a test Bulk Mailer</button>}
              {stage === "tested" && <button className={btnGreen} onClick={() => { setStage("published-build"); onPublished({ code: f.code, name: f.name, region: f.region, type: "custom", folders: ["Default", SUPPLIER_FOLDER[f.region]], updated: new Date().toISOString().slice(0, 10), isNew: true }); }}>Send to {SUPPLIER_FOLDER[f.region]} for production</button>}
              <button className={btnSecondary} onClick={onCancel}>Cancel</button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
