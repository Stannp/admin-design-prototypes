import { useState } from 'react';
import {
  Icon, ICONS, btnSecondary, btnGreen, btnPrimary, Pill, STATUS_TONE, Card, Notice, Breadcrumb, KV, Modal, Field, Select, Textarea, Input, btnDanger, money, fmtDate,
} from './ui';
import { STAFF, ADDONS, DIRECTORS } from './data';

// ---- Bulk Mailer page in Filament ----
// A row with an Edit link that opens that step of the Bulk Mailer (drafts only)
const EditRow = ({ k, step, onEdit, editable, children }) => (
  <div className="grid grid-cols-[180px_1fr_auto] gap-4 py-2.5 border-b border-d-border last:border-b-0 text-sm items-start">
    <span className="text-d-fg-3">{k}</span>
    <span className="text-d-fg">{children}</span>
    {editable ? <button onClick={() => onEdit(step)} className="bg-transparent border border-transparent text-d-fg-3 cursor-pointer text-[11px] font-medium font-sans px-1.5 py-0.5 rounded-md hover:bg-d-card-2 hover:text-d-fg hover:border-d-border-2">Edit</button> : <span />}
  </div>
);

export function CampaignView({ campaign: c, account, onBack, onBook, onEdit, onRequestApproval, onRecordReply, onToast }) {
  const [confirm, setConfirm] = useState(false);
  const [approval, setApproval] = useState(false);
  const [recording, setRecording] = useState(false);
  const cur = account.currency;
  const draftEdit = c.status === "Draft";
  const requests = c.approvalRequests || [];
  const replies = c.approvalReplies || [];
  const latestReply = replies[replies.length - 1];
  // Waiting = a request was sent after the latest recorded reply (or there's no reply yet)
  const waiting = requests.length > 0 && (!latestReply || requests.length > replies.length);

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
          {c.status === "Draft" && <button className={btnSecondary} onClick={() => setApproval(true)}><Icon d={ICONS.mail} /> Send for director approval</button>}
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
            <EditRow k="Add-ons" step={0} onEdit={onEdit} editable={draftEdit}>{(ADDONS[account.region] || []).filter(a => c.addons.includes(a.id)).map(a => a.name).join(", ") || "—"}</EditRow>
            <EditRow k="Dispatch" step={0} onEdit={onEdit} editable={draftEdit}>{fmtDate(c.sendDate)}</EditRow>
            <EditRow k="Artwork" step={1} onEdit={onEdit} editable={draftEdit}>{c.artwork}{c.variables?.length > 0 && <span className="text-d-fg-3"> · variables {c.variables.map(v => `{${v}}`).join(" ")}</span>}</EditRow>
            <EditRow k="Recipients" step={2} onEdit={onEdit} editable={draftEdit}>{c.groupName} · {c.recipients.toLocaleString("en-GB")} ({c.invalid} invalid)</EditRow>
            <EditRow k="Production note" step={3} onEdit={onEdit} editable={draftEdit}>{c.note || <span className="text-d-fg-4">None</span>}</EditRow>
          </Card>

          <Card title="Price and billing">
            <EditRow k="Agreed price" step={4} onEdit={onEdit} editable={draftEdit}>{money(cur, c.price)}</EditRow>
            <EditRow k="Quote" step={4} onEdit={onEdit} editable={draftEdit}>{c.quoteRef} · approved by the customer by email</EditRow>
            <KV k="Billing">Manual invoice, raised by Sales. No card payment.</KV>
          </Card>

          <Card title="Director approval" action={requests.length > 0 && (
            <div className="flex items-center gap-3">
              {waiting ? <Pill tone="yellow">Waiting for reply</Pill>
                : latestReply?.outcome === "Approved" ? <Pill tone="green">Approved</Pill> : <Pill tone="red">Rejected</Pill>}
              <button className={btnSecondary} onClick={() => setRecording(true)}>Record reply</button>
            </div>
          )}>
            {requests.length === 0 ? (
              <p className="m-0 text-sm text-d-fg-3">Not sent. Only needed for low-margin jobs. Use "Send for director approval" to email a director the details.</p>
            ) : (
              <>
                {/* Requests and replies in the order they happened */}
                {[...requests.map(r => ({ ...r, kind: "request" })), ...replies.map(r => ({ ...r, kind: "reply" }))]
                  .sort((a, b) => a.seq - b.seq)
                  .map((e, i) => e.kind === "request" ? (
                    <KV key={i} k="Request sent">
                      Emailed to <strong className="font-semibold">{e.to}</strong> by {e.by} · {e.at}
                      {e.note && <div className="text-xs text-d-fg-3 mt-1">"{e.note}"</div>}
                    </KV>
                  ) : (
                    <KV key={i} k="Reply recorded">
                      <span className={e.outcome === "Approved" ? "text-d-green-fg font-semibold" : "text-d-red-fg font-semibold"}>{e.outcome}</span> by <strong className="font-semibold">{e.from}</strong> by email · received {e.received}
                      <div className="text-xs text-d-fg-3 mt-1">Recorded by {e.recordedBy} · {e.at}</div>
                      {e.note && <div className="text-xs text-d-fg-3 mt-1">"{e.note}"</div>}
                    </KV>
                  ))}
                <p className="mt-3 mb-0 text-xs text-d-fg-3">The director replies by email, as today. Record their reply here so there's a record on the Bulk Mailer. This doesn't stop it being scheduled.</p>
              </>
            )}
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

      {approval && (
        <ApprovalModal account={account} details={c} onClose={() => setApproval(null)}
          onSend={(r) => { onRequestApproval(r); setApproval(null); }} />
      )}

      {recording && (
        <RecordReplyModal defaultFrom={requests[requests.length - 1]?.to} onClose={() => setRecording(false)}
          onRecord={(r) => { onRecordReply(r); setRecording(false); }} />
      )}

      {confirm && (
        <Modal title={`Schedule ${c.name}?`} subtitle="It can't be undone here." onClose={() => setConfirm(false)}
          footer={<><button className={btnSecondary} onClick={() => setConfirm(false)}>Cancel</button><button className={btnGreen} onClick={() => { onBook(); setConfirm(false); }}>Schedule Bulk Mailer</button></>}>
          {waiting && <div className="mb-4"><Notice tone="yellow" icon={ICONS.clock}>Director approval was requested, but no reply has been recorded yet.</Notice></div>}
          {!waiting && latestReply?.outcome === "Rejected" && <div className="mb-4"><Notice tone="red"><strong>{latestReply.from} rejected this</strong>{latestReply.note ? `: "${latestReply.note}"` : "."}</Notice></div>}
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

// ---- "Send for director approval": used on a draft and at the end of the steps ----
// details: { name, formatName, price, quoteRef, sendDate, recipients }
export function ApprovalModal({ account, details: d, onClose, onSend, sendLabel = "Send email", subtitle }) {
  const [to, setTo] = useState(DIRECTORS[0].name);
  const [note, setNote] = useState("");
  const director = DIRECTORS.find(x => x.name === to);
  return (
    <Modal title="Send for director approval" subtitle={subtitle || "Emails the director the Bulk Mailer's details. They reply by email, as today."} onClose={onClose}
      footer={<><button className={btnSecondary} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={() => onSend({ to, note: note.trim() })}><Icon d={ICONS.mail} /> {sendLabel}</button></>}>
      <div className="flex flex-col gap-4">
        <Field label="Director">
          <Select value={to} onChange={e => setTo(e.target.value)}>{DIRECTORS.map(x => <option key={x.name}>{x.name}</option>)}</Select>
        </Field>
        <Field label="Note (optional)" hint="For example why approval is needed.">
          <Textarea rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Margin is below target because of the hand-inserted pack." />
        </Field>
        <div>
          <div className="text-xs font-semibold text-d-fg-2 mb-1.5">Email preview</div>
          <div className="bg-white text-[#1a1a1a] rounded-lg px-4 py-3 text-[13px] leading-relaxed">
            <div className="text-[#777]">To: {director?.name} &lt;{director?.email}&gt;</div>
            <div className="font-semibold mb-2">Approval needed: {d.name} for {account.name}</div>
            <div>{STAFF.pp.name} has asked you to approve this Bulk Mailer before it's scheduled.</div>
            <ul className="my-2 pl-5">
              <li>Account: {account.name} ({account.region})</li>
              <li>Format: {d.formatName}</li>
              <li>Agreed price: {money(account.currency, d.price)} · quote {d.quoteRef}</li>
              <li>Dispatch: {fmtDate(d.sendDate)} · {Number(d.recipients || 0).toLocaleString("en-GB")} recipients</li>
            </ul>
            {note.trim() && <div className="italic">"{note.trim()}"</div>}
            <div className="mt-2 text-[#415DE5] underline">View the Bulk Mailer in the admin tool</div>
            <div className="mt-2 text-[#777]">Reply to this email to approve or reject it.</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ---- "Record reply": logs what the director said in their email ----
export function RecordReplyModal({ defaultFrom, onClose, onRecord }) {
  const [from, setFrom] = useState(defaultFrom || DIRECTORS[0].name);
  const [outcome, setOutcome] = useState("Approved");
  const [received, setReceived] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);
  const save = () => {
    if (outcome === "Rejected" && !note.trim()) { setError("Add the reason the director gave."); return; }
    onRecord({ from, outcome, received: fmtDate(received), note: note.trim() });
  };
  return (
    <Modal title="Record the director's reply" subtitle="Log what the director said in their email, so there's a record on the Bulk Mailer." onClose={onClose}
      footer={<><button className={btnSecondary} onClick={onClose}>Cancel</button><button className={outcome === "Approved" ? btnGreen : btnDanger} onClick={save}>Record {outcome.toLowerCase()}</button></>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Director">
            <Select value={from} onChange={e => setFrom(e.target.value)}>{DIRECTORS.map(x => <option key={x.name}>{x.name}</option>)}</Select>
          </Field>
          <Field label="Reply received">
            <Input type="date" value={received} onChange={e => setReceived(e.target.value)} />
          </Field>
        </div>
        <Field label="Their answer">
          <div className="flex gap-2.5">
            {["Approved", "Rejected"].map(o => (
              <button key={o} onClick={() => { setOutcome(o); setError(null); }}
                className={`flex-1 px-4 py-2.5 rounded-md border text-sm font-semibold font-sans cursor-pointer ${outcome === o ? (o === "Approved" ? "border-green bg-d-green-bg text-d-green-fg" : "border-red bg-d-red-bg text-d-red-fg") : "border-d-border-2 bg-d-bg-2 text-d-fg-3 hover:text-d-fg"}`}>
                {o}
              </button>
            ))}
          </div>
        </Field>
        <Field label={outcome === "Rejected" ? "Reason" : "Note (optional)"} required={outcome === "Rejected"} error={error}
          hint={outcome === "Rejected" ? "What the director said, e.g. re-quote at a higher price." : "Anything worth keeping from their email."}>
          <Textarea rows={2} value={note} onChange={e => { setNote(e.target.value); setError(null); }} invalid={!!error} />
        </Field>
      </div>
    </Modal>
  );
}
