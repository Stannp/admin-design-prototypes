import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import ScenarioBar from '../../shell/ScenarioBar';
import TopBar from '../../shell/TopBar';
import SideNav from '../../shell/SideNav';
import Toast from '../../shell/Toast';

import { ACCOUNTS, SEED_CAMPAIGNS, SEED_FORMATS, SEED_TEMPLATES, DEMO_FILL, STAFF } from './data';
import { nowStamp } from './ui';
import AccountPage from './account';
import NewBulkMailer, { EMPTY_DRAFT, NewTemplate, EMPTY_TEMPLATE } from './wizard';
import { CampaignView } from './campaign';
import { FormatList, NewFormat } from './formats';

const BASE = '/custom-campaigns';

const SCENARIOS = [
  { id: "uk-brief", label: "UK C5 brief", dot: "#02B680", account: "uk", templateFormat: "A4-LETTER-A5-INSERT",
    note: "Set up a Bulk Mailer on a staff-only format, or a template on the Templates tab." },
  { id: "us-new-format", label: "US job needing a new format", dot: "#FF6900", account: "us", templateFormat: "US-LETTER-6X9-INSERT",
    note: "The format doesn't exist yet. On the Details step, click \"Can't find the format?\"." },
];

let nextId = 704001;
let nextTemplateId = 9901;
let seq = 1; // orders approval requests and replies on the Bulk Mailer page

export default function CustomCampaignsPrototype() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scenario, setScenario] = useState("uk-brief");
  const [campaigns, setCampaigns] = useState(SEED_CAMPAIGNS);
  const [templates, setTemplates] = useState(SEED_TEMPLATES);
  const [formats, setFormats] = useState(SEED_FORMATS);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [tplDraft, setTplDraft] = useState(EMPTY_TEMPLATE);
  const [tab, setTab] = useState("Bulk Mailers");
  const [returnTo, setReturnTo] = useState(null); // "new" | "template/new" when creating a format mid-flow
  const [toast, setToast] = useState(null);

  const sc = SCENARIOS.find(s => s.id === scenario);
  const acctKey = sc.account;
  const account = ACCOUNTS[acctKey];
  const list = campaigns[acctKey];
  const tpls = templates[acctKey];

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(null), 2600); };
  const go = (p = "") => navigate(BASE + (p ? "/" + p : ""));

  const changeScenario = (id) => {
    setScenario(id); setCampaigns(SEED_CAMPAIGNS); setTemplates(SEED_TEMPLATES); setFormats(SEED_FORMATS);
    setDraft(EMPTY_DRAFT); setTplDraft(EMPTY_TEMPLATE); setTab("Bulk Mailers"); setReturnTo(null); go();
  };

  const updateCampaign = (id, fn) => setCampaigns(all => ({ ...all, [acctKey]: all[acctKey].map(c => c.id === id ? fn(c) : c) }));
  const pp = STAFF.pp.name;
  const scheduledText = "Scheduled. Now shows in the customer's account. Sales notified to raise the invoice.";

  // Wizard finished: save as draft or schedule. Also used when editing a draft.
  const submit = (action, approval) => {
    const fmt = formats.find(f => f.code === draft.format);
    const group = account.groups.find(g => g.id === draft.groupId);
    const fields = {
      name: draft.name || "Untitled Bulk Mailer", format: draft.format || "—", formatName: fmt?.name || "—",
      addons: draft.addons, sendDate: draft.sendDate, artwork: draft.artwork, variables: draft.variables,
      groupName: group?.name || "—", recipients: group?.count || 0, invalid: group?.invalid || 0, note: draft.note,
      price: Number(draft.price) || 0, quoteRef: draft.quoteRef,
    };
    let id = draft.editingId;
    if (id) {
      updateCampaign(id, c => {
        let audit = [...c.audit, { at: nowStamp(), who: pp, text: "Draft edited" }];
        if (action === "schedule") audit = [...audit, { at: nowStamp(), who: pp, text: scheduledText }];
        let approvalRequests = c.approvalRequests || [];
        if (approval) {
          audit = [...audit, { at: nowStamp(), who: pp, text: `Director approval email sent to ${approval.to}` }];
          approvalRequests = [...approvalRequests, { to: approval.to, by: pp, at: nowStamp(), note: approval.note, seq: seq++ }];
        }
        return { ...c, ...fields, status: action === "schedule" ? "Scheduled" : "Draft", audit, approvalRequests };
      });
    } else {
      id = nextId++;
      const audit = [{ at: nowStamp(), who: pp, text: "Set up in the admin tool" }];
      if (action === "schedule") audit.push({ at: nowStamp(), who: pp, text: scheduledText });
      if (approval) audit.push({ at: nowStamp(), who: pp, text: `Director approval email sent to ${approval.to}` });
      const c = { id, ...fields, by: pp, createdBy: pp, status: action === "schedule" ? "Scheduled" : "Draft", audit,
        approvalRequests: approval ? [{ to: approval.to, by: pp, at: nowStamp(), note: approval.note, seq: seq++ }] : [] };
      setCampaigns(all => ({ ...all, [acctKey]: [c, ...all[acctKey]] }));
    }
    setDraft(EMPTY_DRAFT);
    showToast(approval ? `Saved as draft and approval email sent to ${approval.to}` : action === "schedule" ? "Bulk Mailer scheduled" : draft.editingId ? "Changes saved" : "Saved as draft. It's hidden from the customer.");
    go(`campaign/${id}`);
  };

  const schedule = (id) => {
    updateCampaign(id, c => ({ ...c, status: "Scheduled", audit: [...c.audit, { at: nowStamp(), who: pp, text: scheduledText }] }));
    showToast("Bulk Mailer scheduled");
  };
  const requestApproval = (id, { to, note }) => {
    const at = nowStamp();
    updateCampaign(id, c => ({ ...c,
      approvalRequests: [...(c.approvalRequests || []), { to, by: pp, at, note, seq: seq++ }],
      audit: [...c.audit, { at, who: pp, text: `Director approval email sent to ${to}` }] }));
    showToast(`Approval email sent to ${to}`);
  };
  const recordReply = (id, { from, outcome, received, note }) => {
    const at = nowStamp();
    updateCampaign(id, c => ({ ...c,
      approvalReplies: [...(c.approvalReplies || []), { from, outcome, received, note, recordedBy: pp, at, seq: seq++ }],
      audit: [...c.audit, { at, who: pp, text: `Director's reply recorded: ${outcome} by ${from}${note ? ` – "${note}"` : ""}` }] }));
    showToast(`Recorded: ${outcome} by ${from}`);
  };
  const editDraft = (c, step = 0) => {
    const group = account.groups.find(g => g.name === c.groupName);
    setDraft({ ...EMPTY_DRAFT, editingId: c.id, name: c.name, format: c.format, addons: c.addons, sendDate: c.sendDate,
      artSource: c.artwork?.startsWith("Template:") ? "template" : c.variables?.length ? "designer" : "pdf",
      artwork: c.artwork, variables: c.variables || [], groupId: group?.id || null, note: c.note,
      price: c.price, quoteRef: c.quoteRef, quoteApproved: true, step });
    go("new");
  };
  const startFormat = (from) => { setReturnTo(from); go("formats/new"); };

  // Routing inside the prototype
  const sub = location.pathname.replace(BASE, "").replace(/^\//, "");
  const parts = sub.split("/");
  let page, nav = "Accounts";

  if (parts[0] === "new") {
    page = <NewBulkMailer account={account} formats={formats} templates={tpls} draft={draft} setDraft={setDraft} demo={DEMO_FILL[scenario]}
      onCancel={() => { setDraft(EMPTY_DRAFT); go(); }} onCreateFormat={() => startFormat("new")} onSubmit={submit} onToast={showToast} />;
  } else if (parts[0] === "template" && parts[1] === "new") {
    page = <NewTemplate account={account} formats={formats} templates={tpls} t={tplDraft} setT={setTplDraft} demoFormat={sc.templateFormat}
      onCancel={() => { setTplDraft(EMPTY_TEMPLATE); setTab("Templates"); go(); }}
      onCreateFormat={() => startFormat("template/new")}
      onSave={(t) => {
        setTemplates(all => ({ ...all, [acctKey]: [{ id: nextTemplateId++, ...t, by: pp, updated: new Date().toISOString().slice(0, 10) }, ...all[acctKey]] }));
        setTplDraft(EMPTY_TEMPLATE); setTab("Templates"); showToast("Template saved. The customer can now use it."); go();
      }} />;
  } else if (parts[0] === "campaign" && parts[1]) {
    const c = list.find(x => String(x.id) === parts[1]);
    page = !c
      ? <div className="text-d-fg-3">Bulk Mailer not found. <span className="underline cursor-pointer" onClick={() => go()}>Back to the account</span></div>
      : <CampaignView campaign={c} account={account} onBack={() => go()} onBook={() => schedule(c.id)} onEdit={(step) => editDraft(c, step)} onRequestApproval={(r) => requestApproval(c.id, r)} onRecordReply={(r) => recordReply(c.id, r)} onToast={showToast} />;
  } else if (parts[0] === "formats") {
    nav = "Format Templates";
    if (parts[1] === "new") {
      page = <NewFormat formats={formats} defaultRegion={account.region} returnToCampaign={!!returnTo} onToast={showToast}
        onCancel={() => { const r = returnTo; setReturnTo(null); go(r || "formats"); }}
        onPublished={(f) => {
          setFormats(all => [f, ...all]);
          showToast(`${f.code} sent to ${f.folders[1]} for production`);
          if (returnTo === "new") setDraft(d => ({ ...d, format: f.code }));
          if (returnTo === "template/new") setTplDraft(t => ({ ...t, format: f.code }));
          const r = returnTo; setReturnTo(null); go(r || "formats");
        }} />;
    } else {
      page = <FormatList formats={formats} onCreate={() => startFormat(null)} />;
    }
  } else {
    page = <AccountPage account={account} campaigns={list} templates={tpls} tab={tab} setTab={setTab}
      onNew={() => { setDraft(EMPTY_DRAFT); go("new"); }} onOpen={(id) => go(`campaign/${id}`)}
      onNewTemplate={() => { setTplDraft(EMPTY_TEMPLATE); go("template/new"); }} />;
  }

  return (
    <div className="font-sans text-d-fg bg-d-bg antialiased min-h-screen">
      <ScenarioBar scenarios={SCENARIOS} scenario={scenario} onChange={changeScenario} />
      <div className="grid grid-cols-[264px_1fr] min-h-full bg-d-bg">
        <TopBar />
        <SideNav active={nav} onNavigate={(label) => {
          if (label === "Format Templates") { setReturnTo(null); go("formats"); }
          else if (label === "Accounts" || label === "Bulk Mailers") go();
        }} />
        <main className="px-8 pt-6 pb-10 min-w-0">{page}</main>
      </div>
      {toast && <Toast message={toast} />}
    </div>
  );
}

CustomCampaignsPrototype.meta = {
  id: 'custom-campaigns',
  label: 'Custom Bulk Mailers, templates & formats',
  description: 'Pre-production sets up Bulk Mailers and templates on a customer account in Filament, on any format and with any add-on, billed by manual invoice. Includes creating new formats with a form. RMAP-663.',
  path: BASE,
  status: 'wip',
};
