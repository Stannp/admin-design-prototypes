import { useState, useMemo, useEffect } from 'react';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnDemo, Pill, Card, Field, Input, Textarea,
  Notice, Breadcrumb, KV, Select, money, fmtDate, pruneErrors, GatedButton, scrollToFirstError,
} from './ui';
import { ADDONS, DIRECTORS, postageName, FIRST_CLASS_IDS } from './data';

const STEPS = ["Details", "Artwork", "Recipients", "Production note", "Price and billing", "Review and schedule"];

export const EMPTY_DRAFT = {
  editingId: null, name: "", format: "", addons: [], sendDate: "", artSource: "designer", artwork: "", variables: [], templateId: null, pdfEdited: false, inserts: [],
  groupId: null, note: "", price: "", volume: "", quoteRef: "", quoteFile: "", quoteApproved: false,
  lowMargin: null, directorBy: "", directorDate: "", step: 0, // lowMargin is null until Standard or Lower margin is chosen
};

// An insert: its own name, format and artwork (Pre-production, 10 Dec)
const BLANK_INSERT = { name: "", format: "", artSource: "designer", artwork: "", variables: [], templateId: null, pdfEdited: false };
export const artLabel = (x) => x.artwork ? `${x.artwork}${x.pdfEdited ? " (edited in the Designer)" : ""}` : "—";

// `skipped` maps a step index to the label shown while that step isn't needed (e.g. Artwork when a template is used)
const Stepper = ({ steps, step, onJump, maxReached, skipped = {} }) => (
  <ol className="flex items-center gap-2 m-0 p-0 list-none mb-6 flex-wrap">
    {steps.map((s, i) => {
      const done = i < step, current = i === step, reachable = i <= maxReached;
      if (skipped[i]) return (
        <li key={s} className="flex items-center gap-2">
          <span title="Not needed: the artwork comes from the template" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-sans border border-dashed border-d-border text-d-fg-4 opacity-70 cursor-default">
            <span className="w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] bg-d-card-2 text-d-fg-4">–</span>
            {skipped[i]}
          </span>
          {i < steps.length - 1 && <span className="w-4 h-px bg-d-border-2" />}
        </li>
      );
      return (
        <li key={s} className="flex items-center gap-2">
          <button disabled={!reachable} onClick={() => reachable && onJump(i)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-sans border cursor-pointer disabled:cursor-default
              ${current ? "bg-d-indigo-bg text-d-indigo-fg border-indigo/50" : done ? "bg-d-card text-d-fg-2 border-d-border-2" : "bg-transparent text-d-fg-4 border-d-border"}`}>
            <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] ${done ? "bg-green text-white" : current ? "bg-indigo text-white" : "bg-d-card-2 text-d-fg-3"}`}>
              {done ? <Icon d={ICONS.check} size={11} stroke={3} /> : i + 1}
            </span>
            {s}
          </button>
          {i < steps.length - 1 && <span className="w-4 h-px bg-d-border-2" />}
        </li>
      );
    })}
  </ol>
);

// Searchable list with filter chips, shared by formats, add-ons, recipient lists and templates
const PickList = ({ placeholder, chips, chip, onChip, rows, empty, footer, invalid }) => (
  <div className={`border rounded-lg overflow-hidden ${invalid ? "border-d-red-fg" : "border-d-border-2"}`}>
    <div className="flex items-center gap-3 px-3 py-2.5 bg-d-bg-2 border-b border-d-border">
      <span className="text-d-fg-3"><Icon d={ICONS.search} /></span>
      <input value={placeholder.value} onChange={e => placeholder.onChange(e.target.value)} placeholder={placeholder.text}
        className="flex-1 bg-transparent border-none outline-none text-sm text-d-fg font-sans placeholder:text-d-fg-4" />
      {chips && (
        <div className="flex gap-1 flex-wrap justify-end">
          {chips.map(([id, l]) => (
            <button key={id} onClick={() => onChip(id)} className={`px-2.5 py-1 rounded-md text-xs font-semibold font-sans border-none cursor-pointer ${chip === id ? "bg-d-card-2 text-d-fg" : "bg-transparent text-d-fg-3 hover:text-d-fg"}`}>{l}</button>
          ))}
        </div>
      )}
    </div>
    <div className="max-h-64 overflow-y-auto">
      {rows.length === 0 ? <div className="px-4 py-6 text-sm text-d-fg-3 text-center">{empty}</div> : rows}
    </div>
    {footer && <div className="flex items-center justify-between px-4 py-2.5 bg-d-bg-2 border-t border-d-border text-sm">{footer}</div>}
  </div>
);
const rowCls = (on) => `flex items-center gap-3 px-4 py-2.5 border-b border-d-border last:border-b-0 cursor-pointer ${on ? "bg-d-indigo-bg" : "hover:bg-d-card-2"}`;

export const FormatPicker = ({ formats, region, value, onChange, onCreateFormat, invalid }) => {
  const [q, setQ] = useState("");
  const [show, setShow] = useState("all");
  const list = useMemo(() => formats.filter(f => f.region === region)
    .filter(f => show === "all" || f.type === show)
    .filter(f => !q || (f.code + " " + f.name).toLowerCase().includes(q.toLowerCase())), [formats, region, show, q]);
  return (
    <PickList invalid={invalid} placeholder={{ text: "Search formats by code or name", value: q, onChange: setQ }}
      chips={[["all", "All"], ["standard", "Customer formats"], ["custom", "Staff-only formats"]]} chip={show} onChip={setShow}
      empty={`No formats match "${q}".`}
      rows={list.map(f => (
        <label key={f.code} className={rowCls(value === f.code)}>
          <input type="radio" name="format" checked={value === f.code} onChange={() => onChange(f.code)} className="accent-[#415DE5]" />
          <code className="font-mono text-[12.5px] text-d-fg w-56 shrink-0">{f.code}</code>
          <span className="text-sm text-d-fg-2 flex-1">{f.name}</span>
          {f.type === "custom" ? <Pill tone="orange">Staff only</Pill> : <Pill tone="neutral">Customer format</Pill>}
        </label>
      ))}
      footer={<>
        <span className="text-d-fg-3">Showing {region} formats only.</span>
        {onCreateFormat && <button className="bg-transparent border-none text-indigo font-semibold cursor-pointer font-sans text-sm inline-flex items-center gap-1.5 hover:underline" onClick={onCreateFormat}>
          Can't find the format? Create a new one <Icon d={ICONS.arrow} size={13} />
        </button>}
      </>} />
  );
};

// Compact format choice for an insert: the same list of formats, as a dropdown
const InsertFormatSelect = ({ formats, region, value, onChange, invalid }) => {
  const list = formats.filter(f => f.region === region);
  return (
    <Select value={value} onChange={e => onChange(e.target.value)} invalid={invalid}>
      <option value="">Choose a format</option>
      <optgroup label="Customer formats">{list.filter(f => f.type !== "custom").map(f => <option key={f.code} value={f.code}>{f.code} – {f.name}</option>)}</optgroup>
      <optgroup label="Staff-only formats">{list.filter(f => f.type === "custom").map(f => <option key={f.code} value={f.code}>{f.code} – {f.name}</option>)}</optgroup>
    </Select>
  );
};

const AddonPicker = ({ region, value, onChange, invalid }) => {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");
  const all = ADDONS[region] || [];
  const groups = ["All", ...new Set(all.map(a => a.group))];
  const list = all.filter(a => group === "All" || a.group === group).filter(a => !q || (a.name + " " + a.code).toLowerCase().includes(q.toLowerCase()));
  const toggle = (a) => onChange(value.includes(a.id) ? value.filter(id => id !== a.id) : [...value, a.id]);
  return (
    <PickList invalid={invalid} placeholder={{ text: "Search add-ons", value: q, onChange: setQ }}
      chips={groups.map(g => [g, g])} chip={group} onChip={setGroup} empty={`No add-ons match "${q}".`}
      rows={list.map(a => (
        <label key={a.id} className={rowCls(value.includes(a.id))}>
          <input type="checkbox" checked={value.includes(a.id)} onChange={() => toggle(a)} className="accent-[#415DE5]" />
          <span className="text-sm text-d-fg flex-1">{a.name} <code className="font-mono text-[11px] text-d-fg-3 ml-1">{a.code}</code></span>
          <span className="text-xs text-d-fg-3 w-40">{a.group}</span>
          {a.accountOnly ? <Pill tone="orange">This account</Pill> : <Pill tone="neutral">Standard</Pill>}
        </label>
      ))}
      footer={<span className="text-d-fg-3">{value.length} selected. Postage: <strong className="font-semibold text-d-fg-2">{postageName(region, value)}</strong>{!value.some(id => FIRST_CLASS_IDS.includes(id)) && " – tick First class to send it first class."}</span>} />
  );
};

// Artwork: a PDF, the Designer (for variables and custom fields), or one of the customer's templates
export const ArtworkPicker = ({ draft, setDraft, templates, allowTemplate = true, allowSupplied = false, error }) => {
  const [q, setQ] = useState("");
  const src = draft.artSource;
  const setSrc = (s) => setDraft(d => ({ ...d, artSource: s, artwork: s === "supplied" ? "Supplied – nothing to print" : "", variables: [], templateId: null, fromTemplateStart: false, pdfEdited: false }));
  // Same order as the campaign wizard: Designer, customer template, PDF
  const sources = [["designer", "Build it in the Designer", "For variables, custom fields and layout changes"]];
  if (allowTemplate) sources.push(["template", "Use one of the customer's templates", "Start from a template already on their account"]);
  sources.push(["pdf", "Upload a PDF", "Finished artwork from the customer"]);
  if (allowSupplied) sources.push(["supplied", "Supplied – nothing to print", "e.g. a brochure the client sends, a BRE or a promo item"]);
  return (
    <div className="flex flex-col gap-5">
      <div className={`grid gap-3 ${sources.length === 4 ? "grid-cols-4" : sources.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {sources.map(([id, l, h]) => (
          <button key={id} onClick={() => setSrc(id)} className={`text-left rounded-lg border p-4 cursor-pointer font-sans ${src === id ? "border-indigo bg-d-indigo-bg" : "border-d-border-2 bg-d-bg-2 hover:border-d-fg-4"}`}>
            <div className="text-sm font-semibold text-d-fg">{l}</div>
            <div className="text-xs text-d-fg-3 mt-1">{h}</div>
          </button>
        ))}
      </div>

      {src === "pdf" && (draft.artwork ? (
        <div className="flex items-center gap-4 bg-d-bg-2 border border-d-border-2 rounded-lg p-4">
          <span className="w-10 h-12 rounded bg-d-card-2 inline-flex items-center justify-center text-d-fg-3"><Icon d={ICONS.file} size={20} /></span>
          <div className="flex-1">
            <div className="text-sm font-medium text-d-fg">{draft.artwork}</div>
            <div className="text-xs text-d-fg-3 mt-0.5">4 pages · sizes and bleed match the format{draft.pdfEdited && <span className="text-d-green-fg"> · Edited in the Designer</span>}</div>
          </div>
          <button className={btnSecondary} title="Opens the PDF in the Designer on the customer's account, to change text, images or add variables"
            onClick={() => setDraft(d => ({ ...d, pdfEdited: true }))}>{draft.pdfEdited ? "Edit again" : "Edit in the Designer"}</button>
          <button className={btnSecondary} onClick={() => setDraft(d => ({ ...d, artwork: "", pdfEdited: false }))}>Replace</button>
        </div>
      ) : (
        <label className="flex flex-col items-center gap-2 border-2 border-dashed border-d-border-2 rounded-lg py-10 cursor-pointer text-d-fg-3 hover:border-indigo hover:text-d-fg">
          <Icon d={ICONS.upload} size={22} /><span className="text-sm font-medium">Upload PDF</span>
          <input type="file" accept="application/pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setDraft(d => ({ ...d, artwork: f.name })); }} />
        </label>
      ))}

      {src === "designer" && (draft.artwork ? (
        <div className="bg-d-bg-2 border border-d-border-2 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Icon d={ICONS.check} /><span className="text-sm font-medium text-d-fg flex-1">Design saved from the Designer</span>
            <button className={btnSecondary} onClick={() => setDraft(d => ({ ...d, artwork: "" }))}>Open again</button>
          </div>
          {draft.variables.length > 0 && <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-d-fg-3">Variables: {draft.variables.map(v => <code key={v} className="font-mono bg-d-card-2 text-d-fg-2 px-1.5 py-0.5 rounded">{`{${v}}`}</code>)}</div>}
        </div>
      ) : (
        <div className="flex items-center gap-4 bg-d-bg-2 border border-d-border-2 rounded-lg p-4">
          <div className="flex-1 text-sm text-d-fg-2">Opens the Designer on the customer's account in a new tab, on the chosen format. Add variables, custom fields and layout changes there, then save.</div>
          <button className={btnPrimary} onClick={() => setDraft(d => ({ ...d, artwork: "Designed in the Designer", variables: ["firstname", "practice", "appointment_date"] }))}>Open the Designer</button>
        </div>
      ))}

      {src === "template" && (
        <PickList placeholder={{ text: draft.format ? `Search the customer's ${draft.format} templates` : "Search the customer's templates", value: q, onChange: setQ }}
          empty={draft.format ? `The customer has no templates on ${draft.format}${q ? ` matching "${q}"` : ""}. Set one up on the Templates tab, or use a PDF or the Designer.` : "No templates match."}
          rows={templates.filter(t => !draft.format || t.format === draft.format).filter(t => !q || t.name.toLowerCase().includes(q.toLowerCase())).map(t => (
            <label key={t.id} className={rowCls(draft.templateId === t.id)}>
              <input type="radio" checked={draft.templateId === t.id} onChange={() => setDraft(d => ({ ...d, templateId: t.id, fromTemplateStart: false, artwork: `Template: ${t.name}`, variables: t.variables }))} className="accent-[#415DE5]" />
              <span className="text-sm text-d-fg flex-1">{t.name}</span>
              <code className="font-mono text-xs text-d-fg-3">{t.format}</code>
              {t.by && <Pill tone="indigo">Staff</Pill>}
            </label>
          ))} />
      )}
      {src === "supplied" && (
        <div className="bg-d-bg-2 border border-d-border-2 rounded-lg p-4 text-sm text-d-fg-2">Nothing is printed for this insert. Add who supplies it and when it arrives in the production note.</div>
      )}
      {error && <span className="text-xs text-d-red-fg">{error}</span>}
    </div>
  );
};

const TemplatePicker = ({ templates, value, onChange }) => {
  const [q, setQ] = useState("");
  const list = templates.filter(t => !q || (t.name + " " + t.format).toLowerCase().includes(q.toLowerCase()));
  return (
    <PickList placeholder={{ text: `Search ${templates.length} templates`, value: q, onChange: setQ }} empty={`No templates match "${q}".`}
      rows={[
        <label key="none" className={rowCls(!value)}>
          <input type="radio" checked={!value} onChange={() => onChange(null)} className="accent-[#415DE5]" />
          <span className="text-sm text-d-fg-2 flex-1">No template – choose the format and artwork myself</span>
        </label>,
        ...list.map(t => (
          <label key={t.id} className={rowCls(value === t.id)}>
            <input type="radio" checked={value === t.id} onChange={() => onChange(t)} className="accent-[#415DE5]" />
            <span className="text-sm text-d-fg flex-1">{t.name}</span>
            <code className="font-mono text-xs text-d-fg-3 w-48">{t.format}</code>
            {t.by ? <Pill tone="indigo">Set up by staff</Pill> : <Pill tone="neutral">Customer's</Pill>}
          </label>
        )),
      ]} />
  );
};

const RecipientPicker = ({ groups, value, onChange, invalid }) => {
  const [q, setQ] = useState("");
  const list = groups.filter(g => !q || g.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <PickList invalid={invalid} placeholder={{ text: `Search ${groups.length} recipient lists`, value: q, onChange: setQ }} empty={`No lists match "${q}".`}
      rows={list.map(g => (
        <label key={g.id} className={rowCls(value === g.id)}>
          <input type="radio" name="group" checked={value === g.id} onChange={() => onChange(g.id)} className="accent-[#415DE5]" />
          <span className="flex-1 text-sm text-d-fg">{g.name}</span>
          <span className="text-sm text-d-fg-2 tabular-nums">{g.count.toLocaleString("en-GB")} recipients</span>
          {g.invalid > 0 ? <Pill tone="orange">{g.invalid} invalid</Pill> : <Pill tone="green">All valid</Pill>}
        </label>
      ))} />
  );
};

const MISSING_LABEL = {
  name: "a name", format: "a format", sendDate: "a dispatch date", artwork: "the artwork",
  groupId: "a recipient list", price: "the agreed price", volume: "the volume", quoteFile: "the quote file", lowMargin: "the margin", quoteRef: "the quote reference", quoteApproved: "the customer's quote approval",
  directorBy: "the approving director", directorDate: "the director approval date",
};

const insertLabel = (k) => {
  const m = k.match(/^ins(Name|Format|Art)(\d+)$/);
  return m && `insert ${Number(m[2]) + 1} ${{ Name: "name", Format: "format", Art: "artwork" }[m[1]]}`;
};

const validateStep = (step, d, region) => {
  const e = {};
  if (step === 0) {
    if (!d.name.trim()) e.name = "Enter a name.";
    if (!d.format) e.format = "Choose a format.";
    if (!d.sendDate) e.sendDate = "Choose a dispatch date.";
    d.inserts.forEach((x, i) => {
      if (!x.name.trim()) e[`insName${i}`] = "Name the insert.";
      if (!x.format) e[`insFormat${i}`] = "Choose the insert's format.";
    });
  }
  if (step === 1) {
    if (!d.artwork) e.artwork = "Add the artwork.";
    d.inserts.forEach((x, i) => { if (!x.artwork) e[`insArt${i}`] = "Add the artwork for this insert."; });
  }
  if (step === 2 && !d.groupId) e.groupId = "Choose the recipient list.";
  if (step === 4) {
    if (!(Number(d.price) > 0)) e.price = "Enter the agreed price.";
    if (!(Number.isInteger(Number(d.volume)) && Number(d.volume) > 0)) e.volume = "Enter the number of pieces quoted, as a whole number.";
    if (!d.quoteFile) e.quoteFile = "Upload the quote.";
    if (d.lowMargin === null) e.lowMargin = "Choose standard or lower margin.";
    if (!d.quoteApproved) e.quoteApproved = "The customer must have approved the quote before this can be scheduled.";
    if (d.lowMargin && !d.directorBy) e.directorBy = "Choose the director who approved it.";
    if (d.lowMargin && !d.directorDate) e.directorDate = "Enter the date it was approved.";
  }
  return e;
};

export default function NewBulkMailer({ account, formats, templates, draft, setDraft, demo, onCancel, onCreateFormat, onSubmit, onToast }) {
  const [errors, setErrors] = useState({});
  // Clear a field's error as soon as it's fixed
  useEffect(() => {
    if (!Object.keys(errors).length) return;
    const kept = pruneErrors(errors, validateStep(draft.step, draft, account.region));
    if (JSON.stringify(kept) !== JSON.stringify(errors)) setErrors(kept);
  }, [draft]); // eslint-disable-line react-hooks/exhaustive-deps
  const [maxReached, setMaxReached] = useState(draft.editingId ? STEPS.length - 1 : draft.step);
  const step = draft.step;
  const set = (k) => (e) => setDraft(d => ({ ...d, [k]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));
  const go = (s) => { setDraft(d => ({ ...d, step: s })); setMaxReached(m => Math.max(m, s)); setErrors({}); };
  // With a template, the Artwork step (1) is skipped in both directions
  // (not when there are inserts, as they still need their own artwork)
  const usingTemplate = !!draft.templateId && !!draft.fromTemplateStart && draft.inserts.length === 0;
  const nextStep = (s) => (usingTemplate && s + 1 === 1 ? 2 : s + 1);
  const prevStep = (s) => (usingTemplate && s - 1 === 1 ? 0 : s - 1);
  const pending = validateStep(step, draft, account.region);
  const missing = Object.keys(pending).map(k => MISSING_LABEL[k] || insertLabel(k) || k);
  const next = () => { setErrors(pending); if (Object.keys(pending).length === 0) go(nextStep(step)); else scrollToFirstError(); };
  const fillDemo = () => { setErrors({}); setDraft(d => ({ ...d, ...demo })); setMaxReached(STEPS.length - 1); };

  const fmt = formats.find(f => f.code === draft.format);
  const group = account.groups.find(g => g.id === draft.groupId);
  const addonNames = (ADDONS[account.region] || []).filter(a => a.group !== "Postage" && draft.addons.includes(a.id)).map(a => a.name);
  const cur = account.currency;
  const editing = !!draft.editingId;
  const setInsert = (i, patch) => setDraft(d => ({ ...d, inserts: d.inserts.map((x, j) => j === i ? { ...x, ...patch } : x) }));
  // ArtworkPicker works on one piece; this points it at insert i
  const insertSetter = (i) => (fn) => setDraft(d => ({ ...d, inserts: d.inserts.map((x, j) => j === i ? (typeof fn === "function" ? fn(x) : fn) : x) }));
  const fmtName = (code) => formats.find(f => f.code === code)?.name;

  return (
    <>
      <div className="flex items-end justify-between mb-5">
        <div>
          <Breadcrumb items={[{ label: "Accounts", onClick: onCancel }, { label: account.name, onClick: onCancel }, { label: editing ? `Edit #${draft.editingId}` : "New Bulk Mailer" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">{editing ? `Edit ${draft.name}` : `New Bulk Mailer for ${account.name}`}</h1>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">Set up by Pre-production. The customer can't see it until it's scheduled, so they can't approve or pay for it on their side.</p>
        </div>
        {!editing && <button className={btnDemo} onClick={fillDemo}>Fill all steps (demo)</button>}
      </div>

      <Stepper steps={STEPS} step={step} onJump={go} maxReached={maxReached} skipped={usingTemplate ? { 1: "Artwork · from template" } : {}} />

      <div className="max-w-4xl">
        {step === 0 && (
          <Card title="Details">
            <div className="grid grid-cols-2 gap-5">
              <Field label="Name" required error={errors.name} className="col-span-2">
                <Input value={draft.name} onChange={set("name")} invalid={!!errors.name} placeholder="e.g. Spring offer – C5 pack" />
              </Field>
              <Field label="Start from a template (optional)" className="col-span-2" hint="Fills in the format and artwork from one of the customer's templates, including ones Pre-production set up for them.">
                <TemplatePicker templates={templates} value={draft.templateId}
                  onChange={(t) => setDraft(d => t
                    ? { ...d, templateId: t.id, fromTemplateStart: true, format: t.format, artSource: "template", artwork: `Template: ${t.name}`, variables: t.variables }
                    : { ...d, templateId: null, fromTemplateStart: false, artSource: "designer", artwork: "", variables: [] })} />
              </Field>
              <Field label="Format" required error={errors.format} className="col-span-2" hint={draft.templateId ? "Set by the template. Choosing a different format removes the template." : "Every format for this account's region, including staff-only formats customers can't choose."}>
                <FormatPicker formats={formats} region={account.region} value={draft.format} invalid={!!errors.format} onCreateFormat={onCreateFormat}
                  onChange={(code) => setDraft(d => {
                    const t = templates.find(x => x.id === d.templateId);
                    return t && t.format !== code ? { ...d, format: code, templateId: null, artSource: "designer", artwork: "", variables: [] } : { ...d, format: code };
                  })} />
              </Field>
              <div className="col-span-2 border-t border-d-border pt-5">
                <div className="text-sm font-semibold text-d-fg">Inserts <span className="font-normal text-d-fg-3">(optional)</span></div>
                <p className="mt-1 mb-4 text-xs text-d-fg-3">Anything that goes in the envelope with the main piece. Each insert can be a different format. You add the artwork for each one on the Artwork step.</p>
                <div className="flex flex-col gap-3">
                  {draft.inserts.map((x, i) => (
                    <div key={i} className="bg-d-bg-2 border border-d-border-2 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wide text-d-fg-3">Insert {i + 1}</span>
                        <button className="bg-transparent border-0 text-d-fg-3 hover:text-d-red-fg cursor-pointer text-xs font-sans" onClick={() => setDraft(d => ({ ...d, inserts: d.inserts.filter((_, j) => j !== i) }))}>Remove</button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="Name" required error={errors[`insName${i}`]}>
                          <Input value={x.name} onChange={e => setInsert(i, { name: e.target.value })} invalid={!!errors[`insName${i}`]} placeholder="e.g. Whitening offer postcard" />
                        </Field>
                        <Field label="Format" required error={errors[`insFormat${i}`]}>
                          <InsertFormatSelect formats={formats} region={account.region} value={x.format} invalid={!!errors[`insFormat${i}`]}
                            onChange={(code) => {
                              if (x.format === code) return;
                              const noPrint = formats.find(f => f.code === code)?.noPrint;
                              setInsert(i, noPrint ? { format: code, artSource: "supplied", artwork: "Supplied – nothing to print", templateId: null, variables: [], pdfEdited: false }
                                : { format: code, ...(x.artSource === "template" || x.artSource === "supplied" ? { artSource: "designer", artwork: "", templateId: null, variables: [] } : {}) });
                            }} />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <button className={`${btnSecondary} w-fit`} onClick={() => setDraft(d => ({ ...d, inserts: [...d.inserts, { ...BLANK_INSERT }] }))}><Icon d={ICONS.plus} /> Add an insert</button>
                </div>
              </div>
              <Field label="Add-ons" error={errors.addons} className="col-span-2" hint="Optional. Lists every add-on in Pricing for this region and format, plus any set up just for this account. Only a few examples are shown in this prototype.">
                <AddonPicker region={account.region} value={draft.addons} onChange={(v) => setDraft(d => ({ ...d, addons: v }))} invalid={!!errors.addons} />
              </Field>
              <Field label="Dispatch date" required error={errors.sendDate}>
                <Input type="date" value={draft.sendDate} onChange={set("sendDate")} invalid={!!errors.sendDate} />
              </Field>
            </div>
          </Card>
        )}

        {step === 1 && (
          <Card title="Artwork">
            {draft.inserts.length === 0 ? (
              <ArtworkPicker draft={draft} setDraft={setDraft} templates={templates} error={errors.artwork} />
            ) : (
              <div className="flex flex-col gap-6">
                {[{ title: "Main piece", x: draft, set: setDraft, err: errors.artwork },
                  ...draft.inserts.map((x, i) => ({ title: `Insert ${i + 1}: ${x.name || "Unnamed"}`, x, set: insertSetter(i), err: errors[`insArt${i}`] }))].map((p, i) => (
                  <div key={i} className={i > 0 ? "border-t border-d-border pt-6" : ""}>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-sm font-semibold text-d-fg">{p.title}</span>
                      <code className="font-mono text-xs text-d-fg-3">{p.x.format}</code>
                      <span className="text-xs text-d-fg-3">{fmtName(p.x.format)}</span>
                    </div>
                    <ArtworkPicker draft={p.x} setDraft={p.set} templates={templates} error={p.err} allowSupplied={i > 0} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {step === 2 && (
          <Card title="Recipients">
            <Field label="Recipient list" required error={errors.groupId} hint="The customer uploads their data to a recipient list on their account first.">
              <RecipientPicker groups={account.groups} value={draft.groupId} onChange={(id) => setDraft(d => ({ ...d, groupId: id }))} invalid={!!errors.groupId} />
            </Field>
            {group?.invalid > 0 && <div className="mt-4"><Notice>{group.invalid} addresses in this list are invalid and won't be sent. The customer can fix them in their account before the dispatch date.</Notice></div>}
          </Card>
        )}

        {step === 3 && (
          <Card title="Production note">
            <Field label="Note for production" hint="Internal only. The customer doesn't see it. For example paper weights, the envelope or how the inserts are packed.">
              <Textarea rows={4} value={draft.note} onChange={set("note")} placeholder="e.g. A5 postcard insert, 350gsm. Customer artwork pages 3–4." />
            </Field>
          </Card>
        )}

        {step === 4 && (
          <Card title="Price and billing">
            <div className="grid grid-cols-2 gap-5">
              <Field label={`Agreed price (${cur})`} required error={errors.price} hint="The price on the quote the customer approved.">
                <Input type="number" value={draft.price} onChange={set("price")} invalid={!!errors.price} placeholder="0.00" />
              </Field>
              <Field label="Volume" required error={errors.volume} hint="The number of pieces on the quote.">
                <Input type="number" min="1" step="1" value={draft.volume} onChange={set("volume")} invalid={!!errors.volume} placeholder="e.g. 18650" />
              </Field>
              {group && Number(draft.volume) > 0 && Number(draft.volume) !== group.count - group.invalid && (
                <div className="col-span-2"><Notice>The quote is for {Number(draft.volume).toLocaleString("en-GB")} pieces, but the recipient list has {(group.count - group.invalid).toLocaleString("en-GB")} valid addresses. Check they match before you schedule it.</Notice></div>
              )}
              <Field label="Quote reference (optional)" className="col-span-2" hint="Whatever Sales call the quote, so it can be found later.">
                <Input value={draft.quoteRef} onChange={set("quoteRef")} placeholder="e.g. Q-2026-1184" />
              </Field>
              <Field label="Billing" className="col-span-2" hint="No card payment is taken. Sales are notified to raise the invoice when it's scheduled.">
                <div className="px-3 py-2.5 rounded-md border border-d-border-2 bg-d-bg-2 text-sm text-d-fg">Manual invoice, raised by Sales</div>
              </Field>
              <Field error={errors.quoteApproved} className="col-span-2">
                <label className="flex items-center gap-2.5 text-sm text-d-fg cursor-pointer">
                  <input type="checkbox" checked={draft.quoteApproved} onChange={set("quoteApproved")} className="w-4 h-4 accent-[#415DE5]" />
                  The customer approved this quote by email
                </label>
              </Field>
              <Field label="Quote file" required error={errors.quoteFile} className="col-span-2" hint="The quote Sales sent the customer, usually an Excel file. Kept with the Bulk Mailer for reference.">
                {draft.quoteFile ? (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-d-border-2 bg-d-bg-2 text-sm text-d-fg">
                    <Icon d={ICONS.file || ICONS.download} /> <span className="flex-1">{draft.quoteFile}</span>
                    <button className="bg-transparent border-0 text-d-fg-3 hover:text-d-fg cursor-pointer text-xs font-sans" onClick={() => setDraft(d => ({ ...d, quoteFile: "" }))}>Remove</button>
                  </div>
                ) : (
                  <label className={`flex items-center justify-center gap-2 px-3 py-4 rounded-md border border-dashed bg-d-bg-2 ${errors.quoteFile ? "border-d-red-fg" : "border-d-border-2"} text-sm text-d-fg-3 cursor-pointer hover:text-d-fg`}>
                    <input type="file" accept=".xlsx,.xls,.csv,.pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setDraft(d => ({ ...d, quoteFile: f.name })); }} />
                    Upload the quote (Excel or PDF)
                  </label>
                )}
              </Field>
              <div className="col-span-2 border-t border-d-border pt-5">
                <Field label="Margin" required error={errors.lowMargin} hint="Sales get lower-margin quotes approved by a director before the job comes to Pre-production. This is only a record of it.">
                  <div className={`flex gap-3 ${errors.lowMargin ? "rounded-md border border-d-red-fg p-2" : ""}`}>
                    {[[false, "Standard margin"], [true, "Lower margin – approved by a director"]].map(([v, l]) => (
                      <label key={l} className={`flex items-center gap-2.5 text-sm text-d-fg cursor-pointer px-3 py-2.5 rounded-md border ${draft.lowMargin === v ? "border-indigo bg-d-indigo-bg" : "border-d-border-2 bg-d-bg-2"}`}>
                        <input type="radio" name="margin" checked={draft.lowMargin === v} onChange={() => setDraft(d => ({ ...d, lowMargin: v }))} className="accent-[#415DE5]" />
                        {l}
                      </label>
                    ))}
                  </div>
                </Field>
              </div>
              {draft.lowMargin && (
                <>
                  <Field label="Approved by" required error={errors.directorBy}>
                    <Select value={draft.directorBy} onChange={set("directorBy")} invalid={!!errors.directorBy}>
                      <option value="">Choose a director</option>
                      {DIRECTORS.map(x => <option key={x.name}>{x.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Date approved" required error={errors.directorDate}>
                    <Input type="date" value={draft.directorDate} onChange={set("directorDate")} invalid={!!errors.directorDate} />
                  </Field>
                </>
              )}
            </div>
          </Card>
        )}

        {step === 5 && (
          <Card title="Review and schedule">
            <KV k="Account">{account.name} · {account.region} · #{account.id}</KV>
            <KV k="Name">{draft.name}</KV>
            <KV k="Format"><code className="font-mono text-[13px]">{draft.format}</code> <span className="text-d-fg-3">– {fmt?.name}</span> {fmt?.type === "custom" && <Pill tone="orange">Staff only</Pill>}</KV>
            <KV k="Postage">{postageName(account.region, draft.addons)}</KV>
            <KV k="Add-ons">{addonNames.join(", ") || "—"}</KV>
            <KV k="Dispatch">{fmtDate(draft.sendDate)}</KV>
            <KV k="Inserts">{draft.inserts.length ? draft.inserts.map((x, i) => <div key={i}>{x.name} · <code className="font-mono text-[13px]">{x.format}</code> · <span className="text-d-fg-3">{artLabel(x)}</span></div>) : "None"}</KV>
            <KV k="Artwork">{artLabel(draft)}{draft.variables.length > 0 && <span className="text-d-fg-3"> · variables {draft.variables.map(v => `{${v}}`).join(" ")}</span>}</KV>
            <KV k="Recipients">{group?.name} · {group?.count.toLocaleString("en-GB")} ({group?.invalid} invalid)</KV>
            <KV k="Production note">{draft.note || <span className="text-d-fg-4">None</span>}</KV>
            <KV k="Price">{money(cur, draft.price)}</KV>
            <KV k="Volume">{Number(draft.volume).toLocaleString("en-GB")} pieces</KV>
            <KV k="Quote">{draft.quoteRef || "No reference"} · approved by the customer by email{draft.quoteFile && <span className="text-d-fg-3"> · {draft.quoteFile}</span>}</KV>
            <KV k="Margin">{draft.lowMargin ? <>Lower margin · approved by {draft.directorBy} on {fmtDate(draft.directorDate)}</> : "Standard"}</KV>
            <KV k="Billing">Manual invoice, raised by Sales</KV>
            <div className="mt-5"><Notice tone="indigo" icon={ICONS.mail}>Send the proof to the customer by secure file transfer before you schedule it. Scheduling shows it in the customer's account and tells Sales to raise the invoice.</Notice></div>
          </Card>
        )}

        <div className="flex gap-2.5 mt-6">
          {step > 0 && <button className={btnSecondary} onClick={() => go(prevStep(step))}>Back</button>}
          {step < 5 && <GatedButton missing={missing} onClick={next} readyClass={btnPrimary}>Next</GatedButton>}
          {step === 5 && (
            <>
              <button className={btnSecondary} onClick={() => onToast("Proof downloaded: " + (draft.name || "bulk-mailer") + " – proof.pdf")}><Icon d={ICONS.download} /> Download proof</button>
              <button className={btnGreen} onClick={() => onSubmit("schedule")}><Icon d={ICONS.check} /> Schedule Bulk Mailer</button>
            </>
          )}
          <button className={`${editing ? btnPrimary : btnSecondary} ml-auto`} onClick={() => onSubmit("draft")}>{editing ? "Save changes" : "Save as draft"}</button>
          <button className={btnSecondary} onClick={onCancel}>Cancel</button>
        </div>
      </div>

    </>
  );
}

// ---- Templates tab: Pre-production sets up a template the customer reuses ----
export const EMPTY_TEMPLATE = { name: "", format: "", artSource: "designer", artwork: "", variables: [], templateId: null, step: 0 };

export function NewTemplate({ account, formats, templates, t, setT, onCancel, onSave, onCreateFormat, demoFormat }) {
  const [errors, setErrors] = useState({});
  const fmt = formats.find(f => f.code === t.format);
  const validateTpl = (x) => {
    const e = {};
    if (!x.name.trim()) e.name = "Enter a template name.";
    if (!x.format) e.format = "Choose a format.";
    if (x.step === 1 && !x.artwork) e.artwork = "Add the artwork.";
    return e;
  };
  useEffect(() => {
    if (!Object.keys(errors).length) return;
    const kept = pruneErrors(errors, validateTpl(t));
    if (JSON.stringify(kept) !== JSON.stringify(errors)) setErrors(kept);
  }, [t]); // eslint-disable-line react-hooks/exhaustive-deps
  const tplPending = validateTpl(t);
  const tplMissing = Object.keys(tplPending).map(k => MISSING_LABEL[k] || k);
  const next = () => {
    const e = validateTpl({ ...t, step: 0 });
    setErrors(e);
    if (Object.keys(e).length) scrollToFirstError();
    if (Object.keys(e).length === 0) setT(x => ({ ...x, step: 1 }));
  };
  const save = () => { if (!t.artwork) { setErrors({ artwork: "Add the artwork." }); scrollToFirstError(); return; } onSave({ name: t.name, format: t.format, variables: t.variables }); };
  return (
    <>
      <div className="flex items-end justify-between mb-5">
        <div>
          <Breadcrumb items={[{ label: "Accounts", onClick: onCancel }, { label: account.name, onClick: onCancel }, { label: "New template" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">New template for {account.name}</h1>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">The customer can use it for their own Bulk Mailers from then on.</p>
        </div>
        <button className={btnDemo} onClick={() => { setErrors({}); setT({ name: "Bristol practice letter + insert", format: demoFormat, artSource: "designer", artwork: "Designed in the Designer", variables: ["firstname", "practice"], templateId: null, step: t.step }); }}>Fill (demo)</button>
      </div>
      <Stepper steps={["Format", "Artwork"]} step={t.step} onJump={(s) => setT(x => ({ ...x, step: s }))} maxReached={t.format && t.name ? 1 : 0} />
      <div className="max-w-4xl">
        {t.step === 0 ? (
          <Card title="Format">
            <div className="flex flex-col gap-5">
              <Field label="Template name" required error={errors.name}><Input value={t.name} onChange={e => setT(x => ({ ...x, name: e.target.value }))} invalid={!!errors.name} /></Field>
              <Field label="Format" required error={errors.format}>
                <FormatPicker formats={formats} region={account.region} value={t.format} onChange={(v) => setT(x => ({ ...x, format: v }))} onCreateFormat={onCreateFormat} invalid={!!errors.format} />
              </Field>
              {fmt?.type === "custom" && <Notice>This is a staff-only format. Check it's priced for this account before the customer sends with the template, or their checkout could show the wrong price.</Notice>}
            </div>
          </Card>
        ) : (
          <Card title="Artwork">
            <ArtworkPicker draft={t} setDraft={setT} templates={templates} allowTemplate={false} error={errors.artwork} />
          </Card>
        )}
        <div className="flex gap-2.5 mt-6">
          {t.step === 1 && <button className={btnSecondary} onClick={() => setT(x => ({ ...x, step: 0 }))}>Back</button>}
          {t.step === 0
            ? <GatedButton missing={tplMissing} onClick={next} readyClass={btnPrimary}>Next</GatedButton>
            : <GatedButton missing={tplMissing} onClick={save} readyClass={btnGreen}><Icon d={ICONS.check} /> Save template</GatedButton>}
          <button className={`${btnSecondary} ml-auto`} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </>
  );
}
