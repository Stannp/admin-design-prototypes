import { useState } from 'react';
import {
  Icon, ICONS, btnSecondary, btnGreen, btnPrimary, Pill, STATUS_TONE, Card, Notice, Breadcrumb, KV, Modal, Field, Select, Textarea, Input, btnDanger, money, fmtDate,
} from './ui';
import { STAFF, ADDONS, postageName } from './data';
import { artLabel } from './wizard';

// ---- Bulk Mailer page in Filament ----
// A row with an Edit link that opens that step of the Bulk Mailer (drafts only)
const EditRow = ({ k, step, onEdit, editable, children }) => (
  <div className="grid grid-cols-[180px_1fr_auto] gap-4 py-2.5 border-b border-d-border last:border-b-0 text-sm items-start">
    <span className="text-d-fg-3">{k}</span>
    <span className="text-d-fg">{children}</span>
    {editable ? <button onClick={() => onEdit(step)} className="bg-transparent border border-transparent text-d-fg-3 cursor-pointer text-[11px] font-medium font-sans px-1.5 py-0.5 rounded-md hover:bg-d-card-2 hover:text-d-fg hover:border-d-border-2">Edit</button> : <span />}
  </div>
);

export function CampaignView({ campaign: c, account, onBack, onBook, onEdit, onToast }) {
  const [confirm, setConfirm] = useState(false);
  const cur = account.currency;
  const draftEdit = c.status === "Draft";

  return (
    <>
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <Breadcrumb items={[{ label: "Accounts", onClick: onBack }, { label: account.name, onClick: onBack }, { label: "Bulk Mailers" }, { label: `#${c.id}` }]} />
          <div className="flex items-center gap-3">
            <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">{c.name}</h1>
            <Pill tone={STATUS_TONE[c.status]}>{c.status}</Pill>
          </div>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">Set up by {c.createdBy} ({STAFF.pp.role}) on {account.name}'s account</p>
        </div>
        <div className="flex gap-2.5">
          <button className={btnSecondary} onClick={() => onToast(`Proof downloaded: ${c.name} – proof.pdf`)}><Icon d={ICONS.download} /> Download proof</button>
          {c.status === "Draft" && <button className={btnSecondary} onClick={() => onEdit(0)}>Edit</button>}
          {c.status === "Draft" && <button className={btnGreen} onClick={() => setConfirm(true)}><Icon d={ICONS.check} /> Schedule Bulk Mailer</button>}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-6 items-start">
        <div className="flex flex-col gap-6">
          {c.status === "Scheduled" && (
            <Notice tone="indigo" icon={ICONS.mail}>Scheduled. It shows in {account.name}'s account and will be dispatched on {fmtDate(c.sendDate)}. Sales have been notified to raise the invoice for {money(cur, c.price)}.</Notice>
          )}
          {c.status === "Draft" && (
            <Notice tone="indigo" icon={ICONS.shield}><strong>Draft – hidden from the customer.</strong> They can't see, approve or pay for it on their side, so a staff-only format can't be booked at the wrong price. Send the proof by secure file transfer, then schedule it.</Notice>
          )}

          <Card title="Bulk Mailer">
            <EditRow k="Format" step={0} onEdit={onEdit} editable={draftEdit}><code className="font-mono text-[13px]">{c.format}</code> <span className="text-d-fg-3">– {c.formatName}</span></EditRow>
            <EditRow k="Postage" step={0} onEdit={onEdit} editable={draftEdit}>{postageName(account.region, c.addons)}</EditRow>
            <EditRow k="Add-ons" step={0} onEdit={onEdit} editable={draftEdit}>{(ADDONS[account.region] || []).filter(a => a.group !== "Postage" && c.addons.includes(a.id)).map(a => a.name).join(", ") || "—"}</EditRow>
            <EditRow k="Dispatch" step={0} onEdit={onEdit} editable={draftEdit}>{fmtDate(c.sendDate)}</EditRow>
            <EditRow k="Inserts" step={0} onEdit={onEdit} editable={draftEdit}>
              {c.inserts?.length ? c.inserts.map((x, i) => <div key={i}>{x.name} · <code className="font-mono text-[13px]">{x.format}</code> · <span className="text-d-fg-3">{artLabel(x)}</span></div>) : <span className="text-d-fg-4">None</span>}
            </EditRow>
            <EditRow k="Artwork" step={1} onEdit={onEdit} editable={draftEdit}>{artLabel(c)}{c.variables?.length > 0 && <span className="text-d-fg-3"> · variables {c.variables.map(v => `{${v}}`).join(" ")}</span>}</EditRow>
            <EditRow k="Recipients" step={2} onEdit={onEdit} editable={draftEdit}>{c.groupName} · {c.recipients.toLocaleString("en-GB")} ({c.invalid} invalid)</EditRow>
            <EditRow k="Production note" step={3} onEdit={onEdit} editable={draftEdit}>{c.note || <span className="text-d-fg-4">None</span>}</EditRow>
          </Card>

          <Card title="Price and billing">
            <EditRow k="Agreed price" step={4} onEdit={onEdit} editable={draftEdit}>{money(cur, c.price)}</EditRow>
            <EditRow k="Volume" step={4} onEdit={onEdit} editable={draftEdit}>{c.volume ? `${c.volume.toLocaleString("en-GB")} pieces` : "—"}</EditRow>
            <EditRow k="Quote" step={4} onEdit={onEdit} editable={draftEdit}>
              {c.quoteRef || "No reference"} · approved by the customer by email
              {c.quoteFile && <div className="mt-1"><button onClick={() => onToast(`Downloaded: ${c.quoteFile}`)} className="inline-flex items-center gap-1.5 bg-transparent border-0 p-0 text-d-indigo-fg hover:underline cursor-pointer text-sm font-sans"><Icon d={ICONS.download} /> {c.quoteFile}</button></div>}
            </EditRow>
            <EditRow k="Margin" step={4} onEdit={onEdit} editable={draftEdit}>
              {c.lowMargin ? <>Lower margin · approved by <strong className="font-semibold">{c.directorBy}</strong> on {fmtDate(c.directorDate)}</> : "Standard"}
            </EditRow>
            <KV k="Billing">Manual invoice, raised by Sales. No card payment.</KV>
          </Card>

        </div>

        <Card title="Audit log">
          <ol className="m-0 p-0 list-none flex flex-col gap-4">
            {[...c.audit].reverse().map((a, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-indigo shrink-0" />
                <div>
                  <div className="text-sm text-d-fg">{a.text}</div>
                  <div className="text-xs text-d-fg-3 mt-0.5">{a.who} · {a.at}</div>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>


      {confirm && (
        <Modal title={`Schedule ${c.name}?`} subtitle="It can't be undone here." onClose={() => setConfirm(false)}
          footer={<><button className={btnSecondary} onClick={() => setConfirm(false)}>Cancel</button><button className={btnGreen} onClick={() => { onBook(); setConfirm(false); }}>Schedule Bulk Mailer</button></>}>
          <ul className="m-0 pl-5 text-sm text-d-fg-2 flex flex-col gap-1.5">
            <li>Dispatch on {fmtDate(c.sendDate)} to {c.recipients.toLocaleString("en-GB")} recipients.</li>
            <li>It shows in {account.name}'s account straight away.</li>
            <li>No card payment is taken. Sales are notified to raise an invoice for {money(cur, c.price)}.</li>
          </ul>
        </Modal>
      )}
    </>
  );
}

