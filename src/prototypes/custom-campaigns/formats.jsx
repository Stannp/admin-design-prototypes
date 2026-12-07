import { useState, useMemo } from 'react';
import { Table, Thead, Tbody, Tr, Th, Td, TableToolbar } from '../../shell/Table';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnDemo, Pill, Card, Field, Input, Select, Notice, Breadcrumb, fmtDate,
} from './ui';
import { jsonFor, DEMO_NEW_FORMAT } from './data';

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
          <Thead><Tr><Th>Code</Th><Th>Name</Th><Th>Region</Th><Th>Who can use it</Th><Th>Published to</Th><Th>Updated</Th></Tr></Thead>
          <Tbody>
            {rows.map(f => (
              <Tr key={f.code}>
                <Td><code className="font-mono text-[12.5px]">{f.code}</code> {f.isNew && <Pill tone="indigo">New</Pill>}</Td>
                <Td className="text-d-fg-2">{f.name}</Td>
                <Td>{f.region}</Td>
                <Td>{f.type === "custom" ? <Pill tone="orange">Staff only</Pill> : <Pill tone="neutral">Customers and staff</Pill>}</Td>
                <Td className="text-d-fg-2 text-sm">{f.folders.join(", ")}</Td>
                <Td className="text-d-fg-2 tabular-nums">{fmtDate(f.updated)}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </div>
    </>
  );
}

// ---- New format: the PPUK045 steps as one page ----
export function NewFormat({ formats, defaultRegion, demo, returnToCampaign, onCancel, onPublished, onToast }) {
  const [f, setF] = useState({ code: "", name: "", region: defaultRegion || "UK", copyFrom: "", json: "", ppi: "" });
  const [stage, setStage] = useState("draft"); // draft | published-default | tested | published-build
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF(x => ({ ...x, [k]: e.target.value }));

  let jsonError = null;
  if (f.json.trim()) { try { JSON.parse(f.json); } catch (e) { jsonError = e.message; } }

  const copyFrom = (code) => setF(x => ({ ...x, copyFrom: code, json: code ? jsonFor(code).replace(new RegExp(`"${code}"`), `"${x.code || "NEW-FORMAT"}"`) : x.json }));
  const fillDemo = () => { setErrors({}); setF({ ...DEMO_NEW_FORMAT, ppi: "" }); };

  const check = () => {
    const e = {};
    if (!/^[A-Z0-9-]+$/.test(f.code)) e.code = "Use capital letters, numbers and dashes, e.g. US-9X12-FLAT.";
    else if (formats.some(x => x.code === f.code)) e.code = "A format with this code already exists.";
    if (!f.name.trim()) e.name = "Enter a name staff will recognise.";
    if (!f.json.trim()) e.json = "Add the format's JSON, or copy it from a similar format.";
    else if (jsonError) e.json = "The JSON isn't valid: " + jsonError;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const steps = [
    { id: "published-default", label: "1. Publish to Default" },
    { id: "tested", label: "2. Test with a dummy campaign" },
    { id: "published-build", label: `3. Publish to ${SUPPLIER_FOLDER[f.region]} and test the build` },
  ];
  const order = ["draft", ...steps.map(s => s.id)];
  const reached = (id) => order.indexOf(stage) >= order.indexOf(id);
  const lines = f.json.split("\n").length;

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

      {returnToCampaign && <div className="max-w-5xl mb-5"><Notice tone="indigo" icon={ICONS.arrow}>You came here from a new campaign. Once the format is published to the supplier folder, you'll go back to the campaign with it selected.</Notice></div>}

      <div className="grid grid-cols-[1fr_320px] gap-6 items-start max-w-5xl">
        <div className="flex flex-col gap-6">
          <Card title="Format">
            <div className="grid grid-cols-2 gap-5">
              <Field label="Code" required error={errors.code} hint="Used in the builder and production files.">
                <Input value={f.code} onChange={set("code")} invalid={!!errors.code} placeholder="e.g. US-9X12-FLAT-BROCHURE" className="font-mono" />
              </Field>
              <Field label="Region" required>
                <Select value={f.region} onChange={set("region")}>{["UK", "US", "CA"].map(r => <option key={r}>{r}</option>)}</Select>
              </Field>
              <Field label="Name" required error={errors.name} className="col-span-2" hint="What staff see in the format list.">
                <Input value={f.name} onChange={set("name")} invalid={!!errors.name} placeholder="e.g. 9x12 flat envelope – 4-page brochure" />
              </Field>
            </div>
          </Card>

          <Card title="JSON" action={
            <div className="flex items-center gap-2">
              <span className="text-xs text-d-fg-3">Copy from</span>
              <select value={f.copyFrom} onChange={e => copyFrom(e.target.value)} className="font-sans bg-d-bg-2 border border-d-border-2 rounded-md text-d-fg px-2 py-1.5 text-xs outline-none">
                <option value="">An existing format…</option>
                {formats.filter(x => x.region === f.region).map(x => <option key={x.code} value={x.code}>{x.code}</option>)}
              </select>
            </div>
          }>
            <Field error={errors.json} hint="Dimensions and settings such as pages, trim, bleed, envelope and address area. Copying a similar format is usually quickest.">
              <div className={`flex bg-d-bg-2 border rounded-md overflow-hidden ${errors.json || jsonError ? "border-d-red-fg" : "border-d-border-2"}`}>
                <div className="py-2.5 px-2 text-right font-mono text-[12px] leading-[20px] text-d-fg-4 select-none bg-d-bg border-r border-d-border">
                  {Array.from({ length: Math.max(lines, 14) }, (_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <textarea
                  value={f.json}
                  onChange={set("json")}
                  spellCheck={false}
                  rows={Math.max(lines, 14)}
                  placeholder='{ "name": "NEW-FORMAT", "unit": "mm", "width": 210, ... }'
                  className="flex-1 bg-transparent border-none outline-none resize-none font-mono text-[12.5px] leading-[20px] text-d-fg py-2.5 px-3 placeholder:text-d-fg-4"
                />
              </div>
            </Field>
            <div className="mt-2 text-xs">
              {f.json.trim() && (jsonError
                ? <span className="text-d-red-fg">Invalid JSON: {jsonError}</span>
                : <span className="text-d-green-fg inline-flex items-center gap-1"><Icon d={ICONS.check} size={12} stroke={3} /> Valid JSON</span>)}
            </div>
          </Card>

          <Card title="Printed Postage Impression (optional)">
            <Field hint="Only if this format needs a new PPI. Upload the processed artwork and reference it in the JSON.">
              {f.ppi ? (
                <div className="flex items-center gap-3 text-sm"><Icon d={ICONS.file} /> {f.ppi} <button className={btnSecondary} onClick={() => setF(x => ({ ...x, ppi: "" }))}>Remove</button></div>
              ) : (
                <label className={`${btnSecondary} w-fit`}><Icon d={ICONS.upload} /> Upload PPI<input type="file" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) setF(x => ({ ...x, ppi: file.name })); }} /></label>
              )}
            </Field>
          </Card>
        </div>

        <Card title="Publish and test">
          <ol className="m-0 p-0 list-none flex flex-col gap-3 mb-5">
            {steps.map(s => (
              <li key={s.id} className="flex items-start gap-3 text-sm">
                <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full inline-flex items-center justify-center ${reached(s.id) ? "bg-green text-white" : "bg-d-card-2 text-d-fg-4"}`}>
                  {reached(s.id) ? <Icon d={ICONS.check} size={11} stroke={3} /> : null}
                </span>
                <span className={reached(s.id) ? "text-d-fg" : "text-d-fg-3"}>{s.label}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2.5">
            {stage === "draft" && <button className={btnPrimary} onClick={() => { if (check()) { setStage("published-default"); onToast(`${f.code} published to Default`); } }}>Publish to Default</button>}
            {stage === "published-default" && <button className={btnPrimary} onClick={() => { setStage("tested"); onToast(`Test campaign built on ${f.code}: no problems found`); }}><Icon d={ICONS.flask} /> Create a test campaign</button>}
            {stage === "tested" && <button className={btnGreen} onClick={() => { setStage("published-build"); onPublished({ code: f.code, name: f.name, region: f.region, type: "custom", folders: ["Default", SUPPLIER_FOLDER[f.region]], updated: new Date().toISOString().slice(0, 10), isNew: true }); }}>Publish to {SUPPLIER_FOLDER[f.region]}</button>}
            <button className={btnSecondary} onClick={onCancel}>Cancel</button>
          </div>
          <p className="text-xs text-d-fg-3 mt-4 mb-0">Publishing copies the format into the supplier's build folder, so you don't need to recreate the JSON there by hand.</p>
        </Card>
      </div>
    </>
  );
}
