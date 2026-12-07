import { useState } from 'react';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnOrange, btnDanger, Pill, STATUS_TONE, Card, Field, Input, Textarea,
  Notice, Breadcrumb, KV, Modal, money, margin, fmtDate,
} from './ui';
import { MARGIN_THRESHOLD, STAFF } from './data';

// ---- Campaign page in Filament (Pre-production and directors both land here) ----
export function CampaignView({ campaign: c, account, viewer, onBack, onApprove, onReject, onBook, onResubmit, onOpenEmail, onToast }) {
  const [modal, setModal] = useState(null); // reject | book | resubmit
  const [reason, setReason] = useState("");
  const [newPrice, setNewPrice] = useState(c.price);
  const cur = account.currency;
  const m = margin(c.cost, c.price);
  const isDirector = viewer === "director";
  const lowMargin = m < MARGIN_THRESHOLD;

  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[{ label: "Accounts", onClick: onBack }, { label: account.name, onClick: onBack }, { label: "Campaigns" }, { label: `#${c.id}` }]} />
          <div className="flex items-center gap-3">
            <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">{c.name}</h1>
            <Pill tone={STATUS_TONE[c.status]}>{c.status}</Pill>
          </div>
          <p className="mt-1.5 mb-0 text-sm text-d-fg-3">Set up by {c.createdBy} ({STAFF.pp.role}) on {account.name}'s account</p>
        </div>
        <div className="flex gap-2.5">
          <button className={btnSecondary} onClick={() => onToast(`Proof downloaded: ${c.name} – proof.pdf`)}><Icon d={ICONS.download} /> Download proof</button>
          {!isDirector && c.status === "Approved – ready to book" && <button className={btnGreen} onClick={() => setModal("book")}><Icon d={ICONS.check} /> Book campaign</button>}
          {!isDirector && c.status === "Draft" && !lowMargin && <button className={btnGreen} onClick={() => setModal("book")}><Icon d={ICONS.check} /> Book campaign</button>}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-6 items-start">
        <div className="flex flex-col gap-6">
          {/* Director decision panel */}
          {c.status === "Awaiting director approval" && (
            isDirector ? (
              <div className="bg-d-card border-2 border-yellow/60 rounded-xl p-6">
                <div className="flex items-center gap-2 text-d-yellow-fg text-xs font-bold uppercase tracking-[0.06em] mb-2"><Icon d={ICONS.shield} /> Your approval is needed</div>
                <h2 className="m-0 text-lg font-semibold text-d-fg">Margin {m.toFixed(1)}% is below the {MARGIN_THRESHOLD}% threshold</h2>
                <div className="grid grid-cols-4 gap-4 mt-4">
                  {[["Agreed price", money(cur, c.price)], ["Cost", money(cur, c.cost)], ["Margin", `${m.toFixed(1)}%`], ["Quote", c.quoteRef]].map(([k, v]) => (
                    <div key={k} className="bg-d-bg-2 border border-d-border rounded-lg px-4 py-3">
                      <div className="text-xs text-d-fg-3">{k}</div>
                      <div className="text-base font-semibold text-d-fg mt-1 tabular-nums">{v}</div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-d-fg-3 mt-4 mb-0">Requested by {c.createdBy} on {c.requestedAt}. The customer has approved the quote by email.</p>
                <div className="flex gap-2.5 mt-5">
                  <button className={btnGreen} onClick={onApprove}><Icon d={ICONS.check} /> Approve</button>
                  <button className={btnDanger} onClick={() => setModal("reject")}>Reject…</button>
                </div>
              </div>
            ) : (
              <Notice tone="yellow" icon={ICONS.clock}>
                <strong>Waiting for a director to approve.</strong> The directors were emailed on {c.requestedAt}. You can book the campaign once one of them approves.{" "}
                <span className="underline cursor-pointer" onClick={onOpenEmail}>See the email they received</span>
              </Notice>
            )
          )}
          {c.status === "Approved – ready to book" && (
            <Notice tone="green" icon={ICONS.check}><strong>Approved by {c.approvedBy}</strong> on {c.approvedAt}. {isDirector ? "Pre-production can now book it." : "You can now book the campaign."}</Notice>
          )}
          {c.status === "Rejected – change needed" && (
            <Notice tone="red">
              <strong>Rejected by {c.rejectedBy}:</strong> "{c.rejection}"
              {!isDirector && <div className="mt-2"><button className={btnSecondary} onClick={() => setModal("resubmit")}>Change the price and ask again</button></div>}
            </Notice>
          )}
          {c.status === "Scheduled" && (
            <Notice tone="indigo" icon={ICONS.mail}>Booked. The campaign shows in {account.name}'s account and will be dispatched on {fmtDate(c.sendDate)}. Sales have been notified to raise the invoice for {money(cur, c.price)}.</Notice>
          )}
          {c.status === "Draft" && lowMargin && !isDirector && (
            <Notice tone="yellow" icon={ICONS.shield}>The margin is below {MARGIN_THRESHOLD}%. <span className="underline cursor-pointer" onClick={() => onResubmit(c.price)}>Request director approval</span> before booking.</Notice>
          )}

          <Card title="Campaign">
            <KV k="Format"><code className="font-mono text-[13px]">{c.format}</code> <span className="text-d-fg-3">– {c.formatName}</span></KV>
            <KV k="Postage and dispatch">{c.postage} · {fmtDate(c.sendDate)}</KV>
            <KV k="Artwork">{c.artwork}</KV>
            <KV k="Recipients">{c.groupName} · {c.recipients.toLocaleString("en-GB")} ({c.invalid} invalid)</KV>
            <KV k="Production note">{c.note || <span className="text-d-fg-4">None</span>}</KV>
          </Card>

          <Card title="Price and billing">
            <KV k="Agreed price">{money(cur, c.price)}</KV>
            <KV k="Cost">{money(cur, c.cost)}</KV>
            <KV k="Margin"><span className={lowMargin ? "text-d-yellow-fg font-semibold" : "text-d-green-fg font-semibold"}>{m.toFixed(1)}%</span> {lowMargin && <span className="text-d-fg-3">· below {MARGIN_THRESHOLD}%, needs a director</span>}</KV>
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

      {modal === "reject" && (
        <Modal title="Reject this campaign?" subtitle="Pre-production will see your reason and can change the price and ask again." onClose={() => setModal(null)}
          footer={<><button className={btnSecondary} onClick={() => setModal(null)}>Cancel</button><button className={`${btnPrimary} bg-red hover:bg-red`} disabled={!reason.trim()} onClick={() => { onReject(reason); setModal(null); }}>Reject</button></>}>
          <Field label="Reason" required hint="For example: re-quote at a 20% margin, or check the insert cost with the supplier.">
            <Textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="Why can't this go ahead as it is?" />
          </Field>
        </Modal>
      )}
      {modal === "book" && (
        <Modal title={`Book ${c.name}?`} subtitle="This schedules the campaign. It can't be undone here." onClose={() => setModal(null)}
          footer={<><button className={btnSecondary} onClick={() => setModal(null)}>Cancel</button><button className={btnGreen} onClick={() => { onBook(); setModal(null); }}>Book campaign</button></>}>
          <ul className="m-0 pl-5 text-sm text-d-fg-2 flex flex-col gap-1.5">
            <li>Dispatch on {fmtDate(c.sendDate)} to {c.recipients.toLocaleString("en-GB")} recipients.</li>
            <li>It shows in {account.name}'s account straight away.</li>
            <li>No card payment is taken. Sales are notified to raise an invoice for {money(cur, c.price)}.</li>
          </ul>
        </Modal>
      )}
      {modal === "resubmit" && (
        <Modal title="Change the price and ask again" subtitle="The directors get a new approval email." onClose={() => setModal(null)}
          footer={<><button className={btnSecondary} onClick={() => setModal(null)}>Cancel</button><button className={btnOrange} onClick={() => { onResubmit(Number(newPrice)); setModal(null); }}>Save and request approval</button></>}>
          <Field label={`New agreed price (${cur})`} hint={`Margin at this price: ${margin(c.cost, Number(newPrice)).toFixed(1)}%. If it's ${MARGIN_THRESHOLD}% or more, it won't need approval.`}>
            <Input type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} />
          </Field>
        </Modal>
      )}
    </>
  );
}

// ---- The email a director receives ----
export function ApprovalEmail({ campaign: c, account, onOpen, onBack }) {
  const cur = account.currency;
  const m = margin(c.cost, c.price);
  return (
    <>
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Back to campaign", onClick: onBack }, { label: "Approval email (preview)" }]} />
        <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">Email to the directors</h1>
        <p className="mt-1.5 mb-0 text-sm text-d-fg-3">What each director receives when Pre-production requests approval. Click the button to open the campaign as a director.</p>
      </div>
      <div className="max-w-2xl bg-white text-[#1a1a1a] rounded-xl overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.4)]">
        <div className="px-6 py-4 border-b border-[#e5e5e5] text-sm">
          <div><span className="text-[#777]">From:</span> Stannp Admin &lt;no-reply@…&gt;</div>
          <div><span className="text-[#777]">To:</span> Directors</div>
          <div className="mt-1 font-semibold">Approval needed: {c.name} for {account.name} (margin {m.toFixed(1)}%)</div>
        </div>
        <div className="px-8 py-7 text-[15px] leading-relaxed">
          <p className="mt-0">{c.createdBy} has set up a campaign that needs a director's approval, because its margin is below {MARGIN_THRESHOLD}%.</p>
          <table className="w-full text-sm border-collapse my-5">
            <tbody>
              {[["Account", `${account.name} (${account.region})`], ["Campaign", c.name], ["Format", c.formatName], ["Agreed price", money(cur, c.price)], ["Cost", money(cur, c.cost)], ["Margin", `${m.toFixed(1)}%`], ["Quote", `${c.quoteRef} (approved by the customer)`], ["Dispatch", fmtDate(c.sendDate)]].map(([k, v]) => (
                <tr key={k} className="border-b border-[#eee]"><td className="py-2 pr-4 text-[#777] w-36">{k}</td><td className="py-2">{v}</td></tr>
              ))}
            </tbody>
          </table>
          <button onClick={onOpen} className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#415DE5] text-white font-semibold text-sm border-none cursor-pointer hover:brightness-110">
            Review and approve <Icon d={ICONS.arrow} size={14} />
          </button>
          <p className="text-xs text-[#777] mb-0 mt-6">You can approve or reject it from the campaign page. The campaign can't be booked until a director approves.</p>
        </div>
      </div>
    </>
  );
}
