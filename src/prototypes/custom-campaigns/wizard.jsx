import { useState, useMemo } from 'react';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnOrange, btnDemo, Pill, Card, Field, Input, Select, Textarea,
  Notice, Breadcrumb, KV, money, margin, fmtDate,
} from './ui';
import { MARGIN_THRESHOLD } from './data';

const STEPS = ["Details", "Artwork", "Recipients", "Production note", "Price and billing", "Review and book"];

export const EMPTY_DRAFT = {
  name: "", format: "", postage: "", sendDate: "", artwork: "", groupId: null, note: "",
  cost: "", price: "", quoteRef: "", quoteApproved: false, step: 0,
};

const Stepper = ({ step, onJump, maxReached }) => (
  <ol className="flex items-center gap-2 m-0 p-0 list-none mb-6 flex-wrap">
    {STEPS.map((s, i) => {
      const done = i < step, current = i === step, reachable = i <= maxReached;
      return (
        <li key={s} className="flex items-center gap-2">
          <button
            disabled={!reachable}
            onClick={() => reachable && onJump(i)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-sans border cursor-pointer disabled:cursor-default
              ${current ? "bg-d-indigo-bg text-d-indigo-fg border-indigo/50" : done ? "bg-d-card text-d-fg-2 border-d-border-2" : "bg-transparent text-d-fg-4 border-d-border"}`}
          >
            <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] ${done ? "bg-green text-white" : current ? "bg-indigo text-white" : "bg-d-card-2 text-d-fg-3"}`}>
              {done ? <Icon d={ICONS.check} size={11} stroke={3} /> : i + 1}
            </span>
            {s}
          </button>
          {i < STEPS.length - 1 && <span className="w-4 h-px bg-d-border-2" />}
        </li>
      );
    })}
  </ol>
);

// ---- Step 1: details, including the full format list ----
const FormatPicker = ({ formats, region, value, onChange, onCreateFormat, invalid }) => {
  const [q, setQ] = useState("");
  const [show, setShow] = useState("all");
  const list = useMemo(() => formats
    .filter(f => f.region === region)
    .filter(f => show === "all" || f.type === show)
    .filter(f => !q || (f.code + " " + f.name).toLowerCase().includes(q.toLowerCase())),
  [formats, region, show, q]);
  return (
    <div className={`border rounded-lg overflow-hidden ${invalid ? "border-d-red-fg" : "border-d-border-2"}`}>
      <div className="flex items-center gap-3 px-3 py-2.5 bg-d-bg-2 border-b border-d-border">
        <span className="text-d-fg-3"><Icon d={ICONS.search} /></span>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search formats by code or name" className="flex-1 bg-transparent border-none outline-none text-sm text-d-fg font-sans placeholder:text-d-fg-4" />
        <div className="flex gap-1">
          {[["all", "All"], ["standard", "Customer formats"], ["custom", "Staff-only formats"]].map(([id, l]) => (
            <button key={id} onClick={() => setShow(id)} className={`px-2.5 py-1 rounded-md text-xs font-semibold font-sans border-none cursor-pointer ${show === id ? "bg-d-card-2 text-d-fg" : "bg-transparent text-d-fg-3 hover:text-d-fg"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {list.length === 0 && <div className="px-4 py-6 text-sm text-d-fg-3 text-center">No formats match "{q}".</div>}
        {list.map(f => (
          <label key={f.code} className={`flex items-center gap-3 px-4 py-2.5 border-b border-d-border last:border-b-0 cursor-pointer ${value === f.code ? "bg-d-indigo-bg" : "hover:bg-d-card-2"}`}>
            <input type="radio" name="format" checked={value === f.code} onChange={() => onChange(f.code)} className="accent-[#415DE5]" />
            <code className="font-mono text-[12.5px] text-d-fg w-56 shrink-0">{f.code}</code>
            <span className="text-sm text-d-fg-2 flex-1">{f.name}</span>
            {f.type === "custom" ? <Pill tone="orange">Staff only</Pill> : <Pill tone="neutral">Customer format</Pill>}
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between px-4 py-2.5 bg-d-bg-2 border-t border-d-border text-sm">
        <span className="text-d-fg-3">Showing {region} formats only.</span>
        <button className="bg-transparent border-none text-indigo font-semibold cursor-pointer font-sans text-sm inline-flex items-center gap-1.5 hover:underline" onClick={onCreateFormat}>
          Can't find the format? Create a new one <Icon d={ICONS.arrow} size={13} />
        </button>
      </div>
    </div>
  );
};

const validateStep = (step, d) => {
  const e = {};
  if (step === 0) {
    if (!d.name.trim()) e.name = "Enter a campaign name.";
    if (!d.format) e.format = "Choose a format.";
    if (!d.postage) e.postage = "Choose a postage class.";
    if (!d.sendDate) e.sendDate = "Choose a dispatch date.";
  }
  if (step === 1 && !d.artwork) e.artwork = "Upload the customer's artwork.";
  if (step === 2 && !d.groupId) e.groupId = "Choose the recipient group.";
  if (step === 4) {
    if (!(Number(d.cost) > 0)) e.cost = "Enter the job's cost.";
    if (!(Number(d.price) > 0)) e.price = "Enter the agreed price.";
    if (!d.quoteRef.trim()) e.quoteRef = "Enter the quote reference.";
    if (!d.quoteApproved) e.quoteApproved = "The customer must have approved the quote before this can be booked.";
  }
  return e;
};

export default function NewCampaign({ account, formats, draft, setDraft, demo, onCancel, onCreateFormat, onSubmit, onToast }) {
  const [errors, setErrors] = useState({});
  const [maxReached, setMaxReached] = useState(draft.step);
  const step = draft.step;
  const set = (k) => (e) => setDraft(d => ({ ...d, [k]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));
  const go = (s) => { setDraft(d => ({ ...d, step: s })); setMaxReached(m => Math.max(m, s)); setErrors({}); };
  const next = () => {
    const e = validateStep(step, draft);
    setErrors(e);
    if (Object.keys(e).length === 0) go(step + 1);
  };
  const fillDemo = () => { setErrors({}); setDraft(d => ({ ...d, ...demo, groupId: demo.groupId })); };

  const fmt = formats.find(f => f.code === draft.format);
  const group = account.groups.find(g => g.id === draft.groupId);
  const m = margin(Number(draft.cost), Number(draft.price));
  const needsApproval = Number(draft.price) > 0 && m < MARGIN_THRESHOLD;
  const cur = account.currency;

  return (
    <>
      <div className="flex items-end justify-between mb-5">
        <div>
          <Breadcrumb items={[{ label: "Accounts", onClick: onCancel }, { label: account.name, onClick: onCancel }, { label: "New campaign" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">New campaign for {account.name}</h1>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">Set up by Pre-production. The customer sees it in their account once it's booked.</p>
        </div>
        <button className={btnDemo} onClick={fillDemo}>Fill all steps (demo)</button>
      </div>

      <Stepper step={step} onJump={go} maxReached={maxReached} />

      <div className="max-w-4xl">
        {step === 0 && (
          <Card title="Details">
            <div className="grid grid-cols-2 gap-5">
              <Field label="Campaign name" required error={errors.name} className="col-span-2">
                <Input value={draft.name} onChange={set("name")} invalid={!!errors.name} placeholder="e.g. Spring offer – C5 pack" />
              </Field>
              <Field label="Format" required error={errors.format} className="col-span-2" hint="Every format for this account's region, including staff-only formats customers can't choose.">
                <FormatPicker formats={formats} region={account.region} value={draft.format} onChange={set("format")} onCreateFormat={onCreateFormat} invalid={!!errors.format} />
              </Field>
              <Field label="Postage class" required error={errors.postage}>
                <Select value={draft.postage} onChange={set("postage")} invalid={!!errors.postage}>
                  <option value="">Choose…</option>
                  {(account.region === "UK" ? ["First class", "Second class", "Economy"] : ["First Class", "Marketing Mail"]).map(p => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Dispatch date" required error={errors.sendDate}>
                <Input type="date" value={draft.sendDate} onChange={set("sendDate")} invalid={!!errors.sendDate} />
              </Field>
            </div>
          </Card>
        )}

        {step === 1 && (
          <Card title="Artwork">
            <Field label="Customer's artwork (PDF)" required error={errors.artwork} hint="The file the customer sent by secure file transfer. Pages must match the format.">
              {draft.artwork ? (
                <div className="flex items-center gap-4 bg-d-bg-2 border border-d-border-2 rounded-lg p-4">
                  <span className="w-10 h-12 rounded bg-d-card-2 inline-flex items-center justify-center text-d-fg-3"><Icon d={ICONS.file} size={20} /></span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-d-fg">{draft.artwork}</div>
                    <div className="text-xs text-d-fg-3 mt-0.5">4 pages · checked against <code className="font-mono">{draft.format || "the format"}</code>: sizes and bleed OK</div>
                  </div>
                  <button className={btnSecondary} onClick={() => setDraft(d => ({ ...d, artwork: "" }))}>Replace</button>
                </div>
              ) : (
                <label className="flex flex-col items-center gap-2 border-2 border-dashed border-d-border-2 rounded-lg py-10 cursor-pointer text-d-fg-3 hover:border-indigo hover:text-d-fg">
                  <Icon d={ICONS.upload} size={22} />
                  <span className="text-sm font-medium">Upload PDF</span>
                  <input type="file" accept="application/pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setDraft(d => ({ ...d, artwork: f.name })); }} />
                </label>
              )}
            </Field>
            {draft.artwork && (
              <div className="grid grid-cols-4 gap-3 mt-5">
                {["Letter front", "Letter back", "Insert front", "Insert back"].map(p => (
                  <div key={p} className="aspect-[3/4] rounded-md bg-d-bg-2 border border-d-border-2 flex items-end justify-center p-2 text-[11px] text-d-fg-3">{p}</div>
                ))}
              </div>
            )}
          </Card>
        )}

        {step === 2 && (
          <Card title="Recipients">
            <Field label="Recipient group" required error={errors.groupId} hint="The customer uploads their data to a recipient group on their account first.">
              <div className="border border-d-border-2 rounded-lg overflow-hidden">
                {account.groups.map(g => (
                  <label key={g.id} className={`flex items-center gap-3 px-4 py-3 border-b border-d-border last:border-b-0 cursor-pointer ${draft.groupId === g.id ? "bg-d-indigo-bg" : "hover:bg-d-card-2"}`}>
                    <input type="radio" name="group" checked={draft.groupId === g.id} onChange={() => setDraft(d => ({ ...d, groupId: g.id }))} className="accent-[#415DE5]" />
                    <span className="flex-1 text-sm text-d-fg">{g.name}</span>
                    <span className="text-sm text-d-fg-2 tabular-nums">{g.count.toLocaleString("en-GB")} recipients</span>
                    {g.invalid > 0 ? <Pill tone="orange">{g.invalid} invalid addresses</Pill> : <Pill tone="green">All valid</Pill>}
                  </label>
                ))}
              </div>
            </Field>
            {group?.invalid > 0 && <div className="mt-4"><Notice>{group.invalid} addresses in this group are invalid and won't be sent. The customer can fix them in their account before the dispatch date.</Notice></div>}
          </Card>
        )}

        {step === 3 && (
          <Card title="Production note">
            <Field label="Note for production" hint="Internal only. The customer doesn't see it. For example the insert, paper weight or envelope.">
              <Textarea rows={4} value={draft.note} onChange={set("note")} placeholder="e.g. A5 postcard insert, 350gsm. Customer artwork pages 3–4." />
            </Field>
          </Card>
        )}

        {step === 4 && (
          <Card title="Price and billing">
            <div className="grid grid-cols-3 gap-5">
              <Field label={`Cost (${cur})`} required error={errors.cost} hint="What the job costs us to produce.">
                <Input type="number" value={draft.cost} onChange={set("cost")} invalid={!!errors.cost} placeholder="0.00" />
              </Field>
              <Field label={`Agreed price (${cur})`} required error={errors.price} hint="The price on the quote the customer approved.">
                <Input type="number" value={draft.price} onChange={set("price")} invalid={!!errors.price} placeholder="0.00" />
              </Field>
              <Field label="Margin">
                <div className={`px-3 py-2.5 rounded-md border text-sm font-semibold tabular-nums ${Number(draft.price) > 0 ? (needsApproval ? "border-d-yellow-fg/40 bg-d-yellow-bg text-d-yellow-fg" : "border-d-green-fg/30 bg-d-green-bg text-d-green-fg") : "border-d-border-2 bg-d-bg-2 text-d-fg-4"}`}>
                  {Number(draft.price) > 0 ? `${m.toFixed(1)}%` : "—"}
                </div>
              </Field>
              <Field label="Quote reference" required error={errors.quoteRef}>
                <Input value={draft.quoteRef} onChange={set("quoteRef")} invalid={!!errors.quoteRef} placeholder="e.g. Q-2026-1184" />
              </Field>
              <Field label="Billing" className="col-span-2" hint="No card payment is taken. Sales are notified to raise the invoice when the campaign is booked.">
                <div className="px-3 py-2.5 rounded-md border border-d-border-2 bg-d-bg-2 text-sm text-d-fg">Manual invoice, raised by Sales</div>
              </Field>
              <Field error={errors.quoteApproved} className="col-span-3">
                <label className="flex items-center gap-2.5 text-sm text-d-fg cursor-pointer">
                  <input type="checkbox" checked={draft.quoteApproved} onChange={set("quoteApproved")} className="w-4 h-4 accent-[#415DE5]" />
                  The customer approved this quote by email
                </label>
              </Field>
            </div>
            {needsApproval && (
              <div className="mt-5"><Notice tone="yellow" icon={ICONS.shield}>
                The margin is below {MARGIN_THRESHOLD}%, so a director must approve this campaign before it can be booked. You'll be able to request approval on the last step.
              </Notice></div>
            )}
          </Card>
        )}

        {step === 5 && (
          <Card title="Review and book">
            <KV k="Account">{account.name} · {account.region} · #{account.id}</KV>
            <KV k="Campaign name">{draft.name}</KV>
            <KV k="Format"><code className="font-mono text-[13px]">{draft.format}</code> <span className="text-d-fg-3">– {fmt?.name}</span> {fmt?.type === "custom" && <Pill tone="orange">Staff only</Pill>}</KV>
            <KV k="Postage and dispatch">{draft.postage} · {fmtDate(draft.sendDate)}</KV>
            <KV k="Artwork">{draft.artwork}</KV>
            <KV k="Recipients">{group?.name} · {group?.count.toLocaleString("en-GB")} ({group?.invalid} invalid)</KV>
            <KV k="Production note">{draft.note || <span className="text-d-fg-4">None</span>}</KV>
            <KV k="Price">{money(cur, draft.price)} <span className="text-d-fg-3">· cost {money(cur, draft.cost)} · margin {m.toFixed(1)}%</span></KV>
            <KV k="Quote">{draft.quoteRef} · approved by the customer by email</KV>
            <KV k="Billing">Manual invoice, raised by Sales</KV>
            <div className="mt-5">
              {needsApproval
                ? <Notice tone="yellow" icon={ICONS.shield}>Margin {m.toFixed(1)}% is below {MARGIN_THRESHOLD}%. Requesting approval emails the directors with a link to this campaign. You can book it once a director approves.</Notice>
                : <Notice tone="indigo" icon={ICONS.mail}>Send the proof to the customer by secure file transfer before you book. Booking schedules the campaign, shows it in the customer's account and tells Sales to raise the invoice.</Notice>}
            </div>
          </Card>
        )}

        <div className="flex gap-2.5 mt-6">
          {step > 0 && <button className={btnSecondary} onClick={() => go(step - 1)}>Back</button>}
          {step < 5 && <button className={btnPrimary} onClick={next}>Next</button>}
          {step === 5 && (
            <>
              <button className={btnSecondary} onClick={() => onToast("Proof downloaded: " + (draft.name || "campaign") + " – proof.pdf")}><Icon d={ICONS.download} /> Download proof</button>
              {needsApproval
                ? <button className={btnOrange} onClick={() => onSubmit("request")}><Icon d={ICONS.shield} /> Request director approval</button>
                : <button className={btnGreen} onClick={() => onSubmit("book")}><Icon d={ICONS.check} /> Book campaign</button>}
            </>
          )}
          <button className={`${btnSecondary} ml-auto`} onClick={() => onSubmit("draft")}>Save as draft</button>
          <button className={btnSecondary} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </>
  );
}
