import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import ScenarioBar from '../../shell/ScenarioBar';
import TopBar from '../../shell/TopBar';
import SideNav from '../../shell/SideNav';
import Toast from '../../shell/Toast';

import { ACCOUNTS, SEED_CAMPAIGNS, SEED_FORMATS, DEMO_FILL, STAFF, MARGIN_THRESHOLD } from './data';
import { margin, nowStamp } from './ui';
import AccountPage from './account';
import NewCampaign, { EMPTY_DRAFT } from './wizard';
import { CampaignView, ApprovalEmail } from './campaign';
import { FormatList, NewFormat } from './formats';

const BASE = '/custom-campaigns';

const SCENARIOS = [
  { id: "uk-brief", label: "UK C5 brief", dot: "#02B680", account: "uk",
    note: "Pre-production sets up a brief on an existing staff-only format. Open New campaign." },
  { id: "us-new-format", label: "US job needing a new format", dot: "#FF6900", account: "us",
    note: "The format doesn't exist yet. On the Details step, click \"Can't find the format?\"." },
  { id: "low-margin", label: "Low margin – director approval", dot: "#FCB91D", account: "uk",
    note: `The margin is under ${MARGIN_THRESHOLD}% (placeholder threshold), so a director must approve before it can be booked.` },
];

let nextId = 704001;

export default function CustomCampaignsPrototype() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scenario, setScenario] = useState("uk-brief");
  const [viewer, setViewer] = useState("pp");
  const [campaigns, setCampaigns] = useState(SEED_CAMPAIGNS);
  const [formats, setFormats] = useState(SEED_FORMATS);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [returnToCampaign, setReturnToCampaign] = useState(false);
  const [toast, setToast] = useState(null);

  const sc = SCENARIOS.find(s => s.id === scenario);
  const acctKey = sc.account;
  const account = ACCOUNTS[acctKey];
  const list = campaigns[acctKey];

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(null), 2600); };
  const go = (p = "") => navigate(BASE + (p ? "/" + p : ""));

  const changeScenario = (id) => {
    setScenario(id); setViewer("pp"); setCampaigns(SEED_CAMPAIGNS); setFormats(SEED_FORMATS);
    setDraft(EMPTY_DRAFT); setReturnToCampaign(false); go();
  };

  const updateCampaign = (id, fn) => setCampaigns(all => ({ ...all, [acctKey]: all[acctKey].map(c => c.id === id ? fn(c) : c) }));
  const audit = (c, who, text) => [...c.audit, { at: nowStamp(), who, text }];

  // Wizard finished: draft, request approval, or book
  const submit = (action) => {
    const fmt = formats.find(f => f.code === draft.format);
    const group = account.groups.find(g => g.id === draft.groupId);
    const id = nextId++;
    const pp = `${STAFF.pp.name}`;
    let c = {
      id, name: draft.name || "Untitled campaign", format: draft.format || "—", formatName: fmt?.name || "—",
      postage: draft.postage, sendDate: draft.sendDate, artwork: draft.artwork, groupName: group?.name || "—",
      recipients: group?.count || 0, invalid: group?.invalid || 0, note: draft.note,
      cost: Number(draft.cost) || 0, price: Number(draft.price) || 0, quoteRef: draft.quoteRef,
      by: pp, createdBy: pp, status: "Draft", audit: [{ at: nowStamp(), who: pp, text: "Campaign set up in the admin tool" }],
    };
    if (action === "request") {
      c = { ...c, status: "Awaiting director approval", requestedAt: nowStamp(),
        audit: [...c.audit, { at: nowStamp(), who: pp, text: `Director approval requested (margin ${margin(c.cost, c.price).toFixed(1)}%). Directors emailed.` }] };
    }
    if (action === "book") {
      c = { ...c, status: "Scheduled",
        audit: [...c.audit, { at: nowStamp(), who: pp, text: "Booked. Shows in the customer's account. Sales notified to raise the invoice." }] };
    }
    setCampaigns(all => ({ ...all, [acctKey]: [c, ...all[acctKey]] }));
    setDraft(EMPTY_DRAFT);
    showToast(action === "request" ? "Approval requested. The directors have been emailed." : action === "book" ? "Campaign booked" : "Saved as draft");
    go(`campaign/${id}`);
  };

  const approve = (id) => {
    updateCampaign(id, c => ({ ...c, status: "Approved – ready to book", approvedBy: STAFF.director.name, approvedAt: nowStamp(), audit: audit(c, STAFF.director.name, "Approved by a director") }));
    showToast("Approved. Pre-production has been told they can book it.");
  };
  const reject = (id, reason) => {
    updateCampaign(id, c => ({ ...c, status: "Rejected – change needed", rejectedBy: STAFF.director.name, rejection: reason, audit: audit(c, STAFF.director.name, `Rejected: "${reason}"`) }));
    showToast("Rejected. Pre-production has been told why.");
  };
  const book = (id) => {
    updateCampaign(id, c => ({ ...c, status: "Scheduled", audit: audit(c, STAFF.pp.name, "Booked. Shows in the customer's account. Sales notified to raise the invoice.") }));
    showToast("Campaign booked");
  };
  const resubmit = (id, price) => {
    updateCampaign(id, c => {
      const m = margin(c.cost, price);
      if (m >= MARGIN_THRESHOLD) return { ...c, price, status: "Draft", audit: audit(c, STAFF.pp.name, `Price changed to ${price}. Margin ${m.toFixed(1)}% no longer needs approval.`) };
      return { ...c, price, status: "Awaiting director approval", requestedAt: nowStamp(), audit: audit(c, STAFF.pp.name, `Price changed and director approval requested again (margin ${m.toFixed(1)}%).`) };
    });
    showToast("Saved");
  };

  // Routing inside the prototype
  const sub = location.pathname.replace(BASE, "").replace(/^\//, "");
  const parts = sub.split("/");
  let page, nav = "Accounts";

  if (parts[0] === "new") {
    page = <NewCampaign account={account} formats={formats} draft={draft} setDraft={setDraft} demo={DEMO_FILL[scenario]}
      onCancel={() => { setDraft(EMPTY_DRAFT); go(); }}
      onCreateFormat={() => { setReturnToCampaign(true); go("formats/new"); }}
      onSubmit={submit} onToast={showToast} />;
  } else if (parts[0] === "campaign" && parts[1]) {
    const c = list.find(x => String(x.id) === parts[1]);
    if (!c) page = <div className="text-d-fg-3">Campaign not found. <span className="underline cursor-pointer" onClick={() => go()}>Back to the account</span></div>;
    else if (parts[2] === "email") {
      page = <ApprovalEmail campaign={c} account={account} onBack={() => go(`campaign/${c.id}`)} onOpen={() => { setViewer("director"); go(`campaign/${c.id}`); }} />;
    } else {
      page = <CampaignView campaign={c} account={account} viewer={viewer} onBack={() => go()}
        onApprove={() => approve(c.id)} onReject={(r) => reject(c.id, r)} onBook={() => book(c.id)}
        onResubmit={(p) => resubmit(c.id, p)} onOpenEmail={() => go(`campaign/${c.id}/email`)} onToast={showToast} />;
    }
  } else if (parts[0] === "formats") {
    nav = "Format Templates";
    if (parts[1] === "new") {
      page = <NewFormat formats={formats} defaultRegion={account.region} returnToCampaign={returnToCampaign} onToast={showToast}
        onCancel={() => { if (returnToCampaign) { setReturnToCampaign(false); go("new"); } else go("formats"); }}
        onPublished={(f) => {
          setFormats(all => [f, ...all]);
          showToast(`${f.code} published to ${f.folders[1]}`);
          if (returnToCampaign) { setReturnToCampaign(false); setDraft(d => ({ ...d, format: f.code })); go("new"); }
          else go("formats");
        }} />;
    } else {
      page = <FormatList formats={formats} onCreate={() => go("formats/new")} />;
    }
  } else {
    page = <AccountPage account={account} campaigns={list} viewer={viewer} onNew={() => { setDraft(EMPTY_DRAFT); go("new"); }} onOpen={(id) => go(`campaign/${id}`)} />;
  }

  return (
    <div className="font-sans text-d-fg bg-d-bg antialiased min-h-screen">
      <ScenarioBar scenarios={SCENARIOS} scenario={scenario} onChange={changeScenario}>
        <span className="ml-3 font-medium text-xs text-white/60">Viewing as</span>
        {[["pp", "Pre-production"], ["director", "Director"]].map(([id, l]) => (
          <button key={id} onClick={() => setViewer(id)}
            className={"px-3 py-1 rounded-full border-[1.5px] font-sans font-semibold text-xs cursor-pointer " + (viewer === id ? "bg-white/18 border-white/70 text-white" : "bg-transparent border-white/25 text-white/80 hover:text-white")}>
            {l}
          </button>
        ))}
      </ScenarioBar>
      <div className="grid grid-cols-[264px_1fr] min-h-full bg-d-bg">
        <TopBar />
        <SideNav active={nav} onNavigate={(label) => {
          if (label === "Format Templates") { setReturnToCampaign(false); go("formats"); }
          else if (label === "Accounts" || label === "Campaigns") go();
        }} />
        <main className="px-8 pt-6 pb-10 min-w-0">{page}</main>
      </div>
      {toast && <Toast message={toast} />}
    </div>
  );
}

CustomCampaignsPrototype.meta = {
  id: 'custom-campaigns',
  label: 'Custom campaigns & formats',
  description: 'Pre-production sets up briefs and custom jobs on a customer account in Filament, on any format, with manual invoicing and director approval for low margins. Includes creating new formats. RMAP-663.',
  path: BASE,
  status: 'wip',
};
