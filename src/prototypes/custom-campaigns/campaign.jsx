import { useState } from 'react';
import {
  Icon, ICONS, btnSecondary, btnGreen, Pill, STATUS_TONE, Card, Notice, Breadcrumb, KV, Modal, money, fmtDate,
} from './ui';
import { STAFF, ADDONS } from './data';

// ---- Bulk Mailer page in Filament ----
export function CampaignView({ campaign: c, account, onBack, onBook, onEdit, onToast }) {
  const [confirm, setConfirm] = useState(false);
  const cur = account.currency;

  return (
    <>
      <div className="flex items-end justify-between mb-6">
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
          {c.status === "Draft" && <button className={btnSecondary} onClick={onEdit}>Edit</button>}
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
            <KV k="Format"><code className="font-mono text-[13px]">{c.format}</code> <span className="text-d-fg-3">– {c.formatName}</span></KV>
            <KV k="Add-ons">{(ADDONS[account.region] || []).filter(a => c.addons.includes(a.id)).map(a => a.name).join(", ") || "—"}</KV>
            <KV k="Dispatch">{fmtDate(c.sendDate)}</KV>
            <KV k="Artwork">{c.artwork}{c.variables?.length > 0 && <span className="text-d-fg-3"> · variables {c.variables.map(v => `{${v}}`).join(" ")}</span>}</KV>
            <KV k="Recipients">{c.groupName} · {c.recipients.toLocaleString("en-GB")} ({c.invalid} invalid)</KV>
            <KV k="Production note">{c.note || <span className="text-d-fg-4">None</span>}</KV>
          </Card>

          <Card title="Price and billing">
            <KV k="Agreed price">{money(cur, c.price)}</KV>
            <KV k="Quote">{c.quoteRef} · approved by the customer by email</KV>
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
