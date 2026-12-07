import { useState, useMemo } from 'react';
import { Table, Thead, Tbody, Tr, Th, Td, TableToolbar } from '../../shell/Table';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnDemo, Pill, Card, Field, Input, Select, Notice, Breadcrumb, fmtDate,
} from './ui';
import { specFor, OPTIONS, DEMO_NEW_FORMAT } from './data';

const SUPPLIER_FOLDER = { UK: "UK mailing house", US: "US print partner", CA: "US print partner" };

// ---- Format Templates list ----
export function FormatList({ formats, onCreate }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const rows = useMemo(() => formats
    .filter(f => !region || f.region === region)
    .filter(f => !search || (f.code + " " + f.name).toLowerCase().includes(search.toLowerCase())),
  [formats, search, region]);
  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[{ label: "Format Templates" }, { label: "List" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">Format Templates</h1>
        </div>
        <button className={btnPrimary} onClick={onCreate}><Icon d={ICONS.plus} /> New format</button>
      </div>
      <div className="bg-d-card border border-d-border rounded-xl overflow-hidden">
        <TableToolbar
          searchPlaceholder="Search by code or name..."
          searchValue={search}
          onSearchChange={setSearch}
          filters={[{ label: "All regions", options: ["All regions", "UK", "US", "CA"], value: region || "All regions", onChange: (v) => setRegion(v === "All regions" ? "" : v) }]}
        />
        <Table>
          <Thead><Tr><Th>Code</Th><Th>Name</Th><Th>Region</Th><Th>Who can use it</Th><Th>Available in</Th><Th>Updated</Th></Tr></Thead>
          <Tbody>
            {rows.map(f => (
              <Tr key={f.code}>
                <Td><code className="font-mono text-[12.5px]">{f.code}</code> {f.isNew && <Pill tone="indigo">New</Pill>}</Td>
                <Td className="text-d-fg-2">{f.name}</Td>
                <Td>{f.region}</Td>
                <Td>{f.type === "custom" ? <Pill tone="orange">Staff only</Pill> : <Pill tone="neutral">Customers and staff</Pill>}</Td>
                <Td className="text-d-fg-2 text-sm">{f.folders.map(x => x === "Default" ? "Testing" : `${x} (production)`).join(", ")}</Td>
                <Td className="text-d-fg-2 tabular-nums">{fmtDate(f.updated)}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </div>
    </>
  );
}

// ---- New format: a form instead of hand-written JSON (Shruthi, 7 Dec) ----
const Num = ({ value, onChange, invalid, suffix }) => (
  <div className="relative">
    <Input type="number" step="any" value={value} onChange={onChange} invalid={invalid} className="pr-10" />
    {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-d-fg-3">{suffix}</span>}
  </div>
);

// Simple scaled preview of the sheet and the address area
const Preview = ({ spec }) => {
  const W = Number(spec.width) || 0, H = Number(spec.height) || 0;
  if (!(W > 0 && H > 0)) return <div className="aspect-[3/4] rounded-md bg-d-bg-2 border border-dashed border-d-border-2 flex items-center justify-center text-xs text-d-fg-4 text-center px-6">Enter a width and height to see a preview</div>;
  const scale = 240 / Math.max(W, H);
  const pw = W * scale, ph = H * scale;
  const a = { x: Number(spec.x) * scale, y: Number(spec.y) * scale, w: Number(spec.w) * scale, h: Number(spec.h) * scale };
  const showAddr = a.w > 0 && a.h > 0;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={pw + 2} height={ph + 2}>
        <rect x="1" y="1" width={pw} height={ph} fill="#F5F5F6" stroke="#5C5C63" />
        {showAddr && <rect x={1 + a.x} y={1 + a.y} width={a.w} height={a.h} fill="rgba(65,93,229,0.2)" stroke="#415DE5" strokeDasharray="4 3" />}
        {showAddr && <text x={1 + a.x + 6} y={1 + a.y + 14} fontSize="10" fill="#415DE5" fontFamily="Poppins">Address</text>}
      </svg>
      <div className="text-xs text-d-fg-3 text-center">{W} × {H} {spec.unit} · {spec.pages} pages{spec.envelope !== "None" ? ` · ${spec.envelope} envelope` : ""}{spec.insert !== "None" ? ` · ${spec.insert} insert` : ""}</div>
      <div className="text-[11px] text-d-fg-4">Address shown on: {spec.addressOn}</div>
    </div>
  );
};

export function NewFormat({ formats, defaultRegion, returnToCampaign, onCancel, onPublished, onToast }) {
  const region0 = defaultRegion || "UK";
  const [f, setF] = useState({ code: "", name: "", region: region0, copyFrom: "", spec: specFor("", region0), newPpi: "" });
  const [stage, setStage] = useState("draft"); // draft | published-default | tested | published-build
  const [errors, setErrors] = useState({});
  const [showJson, setShowJson] = useState(false);
  const set = (k) => (e) => setF(x => ({ ...x, [k]: e.target.value }));
  const setSpec = (k) => (e) => setF(x => ({ ...x, spec: { ...x.spec, [k]: e.target.value } }));
  const sp = f.spec;
  const unit = sp.unit;

  const copyFrom = (code) => setF(x => ({ ...x, copyFrom: code, spec: code ? { ...specFor(code, x.region) } : x.spec }));
  const fillDemo = () => { setErrors({}); const demo = DEMO_NEW_FORMAT[region0] || DEMO_NEW_FORMAT.UK; setF({ ...demo, spec: { ...demo.spec }, newPpi: "" }); };
  const changeRegion = (e) => { const r = e.target.value; setF(x => ({ ...x, region: r, copyFrom: "", spec: specFor("", r) })); };

  const check = () => {
    const e = {};
    if (!/^[A-Z0-9-]+$/.test(f.code)) e.code = "Use capital letters, numbers and dashes, e.g. US-9X12-FLAT.";
    else if (formats.some(x => x.code === f.code)) e.code = "A format with this code already exists.";
    if (!f.name.trim()) e.name = "Enter a name staff will recognise.";
    ["width", "height", "pages"].forEach(k => { if (!(Number(sp[k]) > 0)) e[k] = "Required"; });
    ["x", "y", "w", "h"].forEach(k => { if (sp[k] === "" || Number(sp[k]) < 0) e[k] = "Required"; });
    if (!sp.ppi && !f.newPpi) e.ppi = "Choose a postage impression, or upload a new one.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const steps = [
    { id: "published-default", label: "1. Make available for testing", hint: "Staff can use it in the Designer and the Bulk Mailer steps. Customers can't see it." },
    { id: "tested", label: "2. Create a test Bulk Mailer", hint: "A dummy Bulk Mailer on the new format, to check the layout and address area." },
    { id: "published-build", label: `3. Send to ${SUPPLIER_FOLDER[f.region]} for production`, hint: "Copies it to the supplier's production system and test-builds it, so it can be printed." },
  ];
  const order = ["draft", ...steps.map(s => s.id)];
  const reached = (id) => order.indexOf(stage) >= order.indexOf(id);
  const generated = JSON.stringify({ name: f.code || "NEW-FORMAT", ...sp, ppi: f.newPpi || sp.ppi }, null, 2);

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

      {returnToCampaign && <div className="max-w-5xl mb-5"><Notice tone="indigo" icon={ICONS.arrow}>You came here from a new Bulk Mailer or template. Once the format has been sent for production, you'll go back with it selected.</Notice></div>}

      <div className="grid grid-cols-[1fr_320px] gap-6 items-start max-w-6xl">
        <div className="flex flex-col gap-6">
          <Card title="Format" action={
            <div className="flex items-center gap-2">
              <span className="text-xs text-d-fg-3">Copy settings from</span>
              <select value={f.copyFrom} onChange={e => copyFrom(e.target.value)} className="font-sans bg-d-bg-2 border border-d-border-2 rounded-md text-d-fg px-2 py-1.5 text-xs outline-none">
                <option value="">A similar format…</option>
                {formats.filter(x => x.region === f.region).map(x => <option key={x.code} value={x.code}>{x.code}</option>)}
              </select>
            </div>
          }>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Code" required error={errors.code} hint="Used in the builder and production files.">
                <Input value={f.code} onChange={set("code")} invalid={!!errors.code} placeholder="e.g. US-9X12-FLAT-BROCHURE" className="font-mono" />
              </Field>
              <Field label="Region" required>
                <Select value={f.region} onChange={changeRegion}>{["UK", "US", "CA"].map(r => <option key={r}>{r}</option>)}</Select>
              </Field>
              <Field label="Name" required error={errors.name} className="col-span-2" hint="What staff see in the format list.">
                <Input value={f.name} onChange={set("name")} invalid={!!errors.name} placeholder="e.g. 9x12 flat envelope – 4-page brochure" />
              </Field>
            </div>
          </Card>

          <Card title="Size">
            <div className="grid grid-cols-3 gap-5">
              <Field label="Units">
                <Select value={unit} onChange={setSpec("unit")}><option value="mm">Millimetres</option><option value="in">Inches</option></Select>
              </Field>
              <Field label="Width" required error={errors.width}><Num value={sp.width} onChange={setSpec("width")} invalid={!!errors.width} suffix={unit} /></Field>
              <Field label="Height" required error={errors.height}><Num value={sp.height} onChange={setSpec("height")} invalid={!!errors.height} suffix={unit} /></Field>
              <Field label="Pages" required error={errors.pages} hint="Total printed pages, front and back."><Num value={sp.pages} onChange={setSpec("pages")} invalid={!!errors.pages} /></Field>
              <Field label="Trim" hint="Cut off each edge after printing."><Num value={sp.trim} onChange={setSpec("trim")} suffix={unit} /></Field>
              <Field label="Bleed" hint="Artwork past the trim edge."><Num value={sp.bleed} onChange={setSpec("bleed")} suffix={unit} /></Field>
            </div>
          </Card>

          <Card title="Envelope and contents">
            <div className="grid grid-cols-3 gap-5">
              <Field label="Envelope">
                <Select value={sp.envelope} onChange={setSpec("envelope")}>{OPTIONS.envelope[f.region].map(o => <option key={o}>{o}</option>)}</Select>
              </Field>
              <Field label="Fold">
                <Select value={sp.fold} onChange={setSpec("fold")}>{OPTIONS.fold.map(o => <option key={o}>{o}</option>)}</Select>
              </Field>
              <Field label="Insert" hint="Anything added to the main item.">
                <Select value={sp.insert} onChange={setSpec("insert")}>{OPTIONS.insert[f.region].map(o => <option key={o}>{o}</option>)}</Select>
              </Field>
            </div>
          </Card>

          <Card title="Address area">
            <div className="grid grid-cols-5 gap-5">
              <Field label="Printed on" className="col-span-5">
                <Select value={sp.addressOn} onChange={setSpec("addressOn")}>{OPTIONS.addressOn.map(o => <option key={o}>{o}</option>)}</Select>
              </Field>
              <Field label="From left" required error={errors.x}><Num value={sp.x} onChange={setSpec("x")} invalid={!!errors.x} suffix={unit} /></Field>
              <Field label="From top" required error={errors.y}><Num value={sp.y} onChange={setSpec("y")} invalid={!!errors.y} suffix={unit} /></Field>
              <Field label="Width" required error={errors.w}><Num value={sp.w} onChange={setSpec("w")} invalid={!!errors.w} suffix={unit} /></Field>
              <Field label="Height" required error={errors.h}><Num value={sp.h} onChange={setSpec("h")} invalid={!!errors.h} suffix={unit} /></Field>
            </div>
          </Card>

          <Card title="Postage impression (PPI)">
            <div className="grid grid-cols-2 gap-5">
              <Field label="Existing PPI" error={errors.ppi} hint="The postage mark printed on the item.">
                <Select value={f.newPpi ? "" : sp.ppi} onChange={e => { setF(x => ({ ...x, newPpi: "" })); setSpec("ppi")(e); }} invalid={!!errors.ppi} disabled={!!f.newPpi}>
                  <option value="">Choose…</option>
                  {OPTIONS.ppi[f.region].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Or upload a new PPI" hint="Only if this format needs one we don't have.">
                {f.newPpi ? (
                  <div className="flex items-center gap-3 text-sm py-1.5"><Icon d={ICONS.file} /> {f.newPpi} <button className={btnSecondary} onClick={() => setF(x => ({ ...x, newPpi: "" }))}>Remove</button></div>
                ) : (
                  <label className={`${btnSecondary} w-fit`}><Icon d={ICONS.upload} /> Upload PPI<input type="file" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) setF(x => ({ ...x, newPpi: file.name })); }} /></label>
                )}
              </Field>
            </div>
          </Card>

          <div>
            <button className="bg-transparent border-none text-xs text-d-fg-3 cursor-pointer font-sans hover:text-d-fg" onClick={() => setShowJson(v => !v)}>
              {showJson ? "Hide" : "Show"} the generated settings (for developers)
            </button>
            {showJson && <pre className="mt-2 bg-d-bg-2 border border-d-border-2 rounded-md p-3 font-mono text-[12px] text-d-fg-2 overflow-x-auto">{generated}</pre>}
          </div>
        </div>

        <div className="flex flex-col gap-6 sticky top-16">
          <Card title="Preview"><Preview spec={sp} /></Card>
          <Card title="Make it available">
            <ol className="m-0 p-0 list-none flex flex-col gap-3 mb-5">
              {steps.map(s => (
                <li key={s.id} className="flex items-start gap-3 text-sm">
                  <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full inline-flex items-center justify-center ${reached(s.id) ? "bg-green text-white" : "bg-d-card-2 text-d-fg-4"}`}>
                    {reached(s.id) ? <Icon d={ICONS.check} size={11} stroke={3} /> : null}
                  </span>
                  <span>
                    <span className={`block ${reached(s.id) ? "text-d-fg" : "text-d-fg-2"}`}>{s.label}</span>
                    <span className="block text-xs text-d-fg-3 mt-0.5">{s.hint}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-2.5">
              {stage === "draft" && <button className={btnPrimary} onClick={() => { if (check()) { setStage("published-default"); onToast(`${f.code} is ready to test`); } }}>Make available for testing</button>}
              {stage === "published-default" && <button className={btnPrimary} onClick={() => { setStage("tested"); onToast(`Test Bulk Mailer built on ${f.code}: no problems found`); }}><Icon d={ICONS.flask} /> Create a test Bulk Mailer</button>}
              {stage === "tested" && <button className={btnGreen} onClick={() => { setStage("published-build"); onPublished({ code: f.code, name: f.name, region: f.region, type: "custom", folders: ["Default", SUPPLIER_FOLDER[f.region]], updated: new Date().toISOString().slice(0, 10), isNew: true }); }}>Send to {SUPPLIER_FOLDER[f.region]} for production</button>}
              <button className={btnSecondary} onClick={onCancel}>Cancel</button>
            </div>
            <p className="text-xs text-d-fg-3 mt-4 mb-0">Step 3 replaces recreating the format by hand in the supplier's build folder.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
