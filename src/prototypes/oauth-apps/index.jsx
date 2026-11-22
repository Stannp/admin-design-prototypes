import { useState, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';

import ScenarioBar from '../../shell/ScenarioBar';
import TopBar from '../../shell/TopBar';
import SideNav from '../../shell/SideNav';
import Toast from '../../shell/Toast';
import { Table, Thead, Tbody, Tr, Th, Td, TableToolbar, TablePagination } from '../../shell/Table';

// ===== Fake credentials =====
const randomString = (len, alphabet = "abcdefghijklmnopqrstuvwxyz0123456789") =>
  Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
const newClientId = () => randomString(32, "0123456789abcdef");
const newSecret = () => randomString(48, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789");

// ===== Seed data: 3 real partners plus made-up apps to show pagination =====
const SEED_APPS = (() => {
  const real = [
    { name: "Zapier", company: "Zapier Inc.", connected: 412, colour: "#FF4F00", returnUrl: "https://zapier.com/dashboard/auth/oauth/return/StannpCLIAPI/" },
    { name: "HubSpot", company: "HubSpot Inc.", connected: 87, colour: "#FF7A59", returnUrl: "https://app.hubspot.com/oauth/stannp/callback" },
    { name: "Make", company: "Celonis", connected: 53, colour: "#6D00CC", returnUrl: "https://www.integromat.com/oauth/cb/stannp" },
  ];
  const madeUp = [
    ["MailBridge", "MailBridge Ltd", 14], ["Postflow", "Postflow GmbH", 9], ["CRM Pilot", "Pilot Software", 31],
    ["LetterLoop", "Loop Labs", 2], ["Dispatchly", "Dispatchly Inc.", 0], ["Inkwell Sync", "Inkwell Systems", 6],
    ["Fundraise Hub", "Charity Tech CIC", 22], ["Shopline Mailer", "Shopline", 11], ["RetainKit", "RetainKit Ltd", 4],
    ["Envelope AI", "Envelope Labs", 0], ["Quillstack", "Quillstack Pty", 3], ["Doorstep CRM", "Doorstep Software", 17],
    ["PrintPal", "PrintPal LLC", 1], ["Northwind Connect", "Northwind Traders", 8], ["Relaymail", "Relay Digital", 5],
    ["Kitebox", "Kitebox Ltd", 0], ["Orbit Automate", "Orbit Communications", 12], ["Stampede", "Stampede Media", 0],
    ["Leadline", "Leadline Inc.", 7], ["Cartwheel", "Cartwheel Commerce", 2],
  ];
  const colours = ["#415DE5", "#02B680", "#E8432A", "#FCB91D", "#0EA5E9", "#A855F7", "#14B8A6", "#F43F5E"];
  const all = [
    ...real,
    ...madeUp.map(([name, company, connected], i) => ({
      name, company, connected,
      colour: i % 4 === 3 ? null : colours[i % colours.length], // some have no logo
      returnUrl: `https://app.${name.toLowerCase().replace(/[^a-z]/g, "")}.com/oauth/stannp/callback`,
    })),
  ];
  // Real partners are oldest; made-up apps added roughly every 9 days after
  return all.map((a, i) => ({
    id: i + 1,
    ...a,
    logo: a.colour ? { colour: a.colour } : null,
    clientId: newClientId(),
    createdTs: new Date(2026, 0, 12 + i * 9).getTime(),
    disabled: a.name === "Kitebox" || a.name === "Stampede",
  }));
})();

const SCENARIOS = [
  { id: "several", label: "Several apps", dot: "#02B680", note: "Developers only. Click a row to edit, or create a new app" },
  { id: "none", label: "No apps yet", dot: "#8E8E93", note: "First visit, before any partner has been set up" },
];

const PAGE_SIZE = 10;
const fmtDate = (ts) => new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// ===== Icons =====
const Icon = ({ d, size = 14, stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICONS = {
  close: "M6 6l12 12M18 6l-12 12",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  warn: "M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  key: "M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM15.5 7.5l3 3L22 7l-3-3",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2",
  plus: "M12 5v14M5 12h14",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
};

// ===== Buttons =====
const btnBase = "inline-flex items-center gap-2 px-4 py-2.5 rounded-md font-sans font-semibold text-sm border cursor-pointer transition-[filter,background]";
const btnPrimary = `${btnBase} border-transparent bg-indigo text-white hover:bg-indigo-hover`;
const btnSecondary = `${btnBase} bg-d-card text-d-fg-2 border-d-border-2 hover:bg-d-card-hover hover:text-d-fg`;
const btnDanger = `${btnBase} border-transparent bg-red text-white hover:brightness-110`;

// ===== Logo: uploaded image, seeded colour tile, or empty placeholder =====
const AppLogo = ({ app, size = 32 }) => {
  const style = { width: size, height: size };
  if (app.logo?.src) return <img src={app.logo.src} alt="" style={style} className="rounded-lg object-cover shrink-0 bg-d-bg-2" />;
  if (app.logo?.colour) {
    return (
      <span style={{ ...style, background: app.logo.colour, fontSize: size * 0.45 }} className="rounded-lg shrink-0 inline-flex items-center justify-center font-bold text-white">
        {app.name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <span style={style} className="rounded-lg shrink-0 inline-flex items-center justify-center bg-d-card-2 border border-d-border-2 text-d-fg-4">
      <Icon d={ICONS.key} size={size * 0.45} />
    </span>
  );
};

const DisabledBadge = () => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold leading-snug bg-d-red-bg text-d-red-fg">
    <span className="w-1.5 h-1.5 rounded-full bg-current" />
    Disabled
  </span>
);

// ===== Modal shell (same look as the account-deletions modal) =====
const Modal = ({ title, subtitle, onClose, children, footer }) => ReactDOM.createPortal(
  <div className="font-sans text-d-fg antialiased fixed inset-0 z-[100] bg-black/55 backdrop-blur-md flex items-start justify-center pt-16 px-6 pb-6 overflow-y-auto animate-[va-fade-in_0.14s_ease-out]" onClick={onClose}>
    <div className="bg-d-card border border-d-border-2 rounded-xl w-full max-w-lg shadow-[0_24px_64px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden animate-[va-modal-in_0.18s_cubic-bezier(.2,.7,.3,1)]" onClick={e => e.stopPropagation()}>
      <header className="flex items-start gap-4 px-6 pt-5 pb-4 border-b border-d-border">
        <div className="flex-1 min-w-0">
          <h2 className="m-0 text-base font-semibold text-d-fg">{title}</h2>
          {subtitle && <p className="mt-1 mb-0 text-sm text-d-fg-3 leading-snug">{subtitle}</p>}
        </div>
        {onClose && (
          <button className="shrink-0 w-8 h-8 rounded-md bg-transparent border-none cursor-pointer text-d-fg-3 inline-flex items-center justify-center hover:bg-d-card-2 hover:text-d-fg" onClick={onClose}>
            <Icon d={ICONS.close} size={16} />
          </button>
        )}
      </header>
      <div className="px-6 py-5 flex flex-col gap-4">{children}</div>
      <footer className="px-6 py-4 border-t border-d-border flex items-center justify-end gap-2.5">{footer}</footer>
    </div>
  </div>,
  document.body
);

const Warning = ({ children, tone = "orange" }) => (
  <div className={`flex gap-3 rounded-lg px-4 py-3 text-sm leading-snug ${tone === "red" ? "bg-d-red-bg text-d-red-fg" : "bg-d-orange-bg text-d-orange-fg"}`}>
    <span className="shrink-0 mt-0.5"><Icon d={ICONS.warn} size={16} /></span>
    <div>{children}</div>
  </div>
);

// Read-only value with a copy button
const CopyValue = ({ label, value, onCopy }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs font-semibold text-d-fg-2">{label}</span>
    <div className="flex items-center gap-2 bg-d-bg-2 border border-d-border-2 rounded-md pl-3 pr-1.5 py-1.5">
      <code className="flex-1 min-w-0 break-all font-mono text-[13px] text-d-fg">{value}</code>
      <button
        className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-d-card border border-d-border-2 text-d-fg-2 text-xs font-semibold font-sans cursor-pointer hover:bg-d-card-hover hover:text-d-fg"
        onClick={() => { navigator.clipboard?.writeText(value).catch(() => {}); onCopy?.(label); }}
      >
        <Icon d={ICONS.copy} size={12} /> Copy
      </button>
    </div>
  </div>
);

// ===== Form fields =====
const Field = ({ label, required, hint, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold text-d-fg-2">
      {label}{required && <span className="text-d-red-fg ml-0.5">*</span>}
    </label>
    {children}
    {error ? <span className="text-xs text-d-red-fg">{error}</span> : hint && <span className="text-xs text-d-fg-3">{hint}</span>}
  </div>
);
const Input = ({ invalid, ...props }) => (
  <input
    className={`font-sans bg-d-bg-2 border rounded-md text-d-fg px-3 py-2.5 text-sm w-full transition-[border-color,box-shadow] outline-none placeholder:text-d-fg-4 focus:ring-[3px] ${invalid ? "border-d-red-fg focus:ring-red/20" : "border-d-border-2 focus:border-indigo focus:ring-indigo/20"}`}
    {...props}
  />
);

const validate = (f) => {
  const e = {};
  if (!f.name.trim()) e.name = "Enter a name.";
  if (!f.company.trim()) e.company = "Enter the company behind the app.";
  const url = f.returnUrl.trim();
  if (!url) e.returnUrl = "Enter a return address.";
  else if (!/^https:\/\/[^\s/]+\.[^\s]+$/i.test(url)) e.returnUrl = "The return address must be a full https:// address.";
  return e;
};

// Name, company, logo and return address: shared by create and edit
const AppFields = ({ form, setForm, errors }) => {
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const onLogo = (e) => {
    const file = e.target.files?.[0];
    if (file) setForm(f => ({ ...f, logo: { src: URL.createObjectURL(file) } }));
  };
  return (
    <div className="grid grid-cols-2 gap-5">
      <Field label="Name" required error={errors.name} hint="Shown to customers when they connect, and in Connected applications.">
        <Input value={form.name} onChange={set("name")} invalid={!!errors.name} placeholder="e.g. Zapier" />
      </Field>
      <Field label="Company" required error={errors.company} hint='Shown under the name, as "by <company>".'>
        <Input value={form.company} onChange={set("company")} invalid={!!errors.company} placeholder="e.g. Zapier Inc." />
      </Field>
      <div className="col-span-2">
        <Field label="Logo" hint="Optional. Shown beside the name. Square PNG or SVG.">
          <div className="flex items-center gap-3">
            <AppLogo app={{ name: form.name || "?", logo: form.logo }} size={44} />
            <label className={`${btnSecondary} py-2`}>
              <Icon d={ICONS.upload} /> {form.logo ? "Replace logo" : "Upload logo"}
              <input type="file" accept="image/*" className="hidden" onChange={onLogo} />
            </label>
            {form.logo && (
              <button className="bg-transparent border-none text-sm font-medium text-d-fg-3 cursor-pointer hover:text-d-fg" onClick={() => setForm(f => ({ ...f, logo: null }))}>Remove</button>
            )}
          </div>
        </Field>
      </div>
      <div className="col-span-2">
        <Field label="Return address" required error={errors.returnUrl} hint="Where customers are sent back to after approving. Must be https.">
          <Input value={form.returnUrl} onChange={set("returnUrl")} invalid={!!errors.returnUrl} placeholder="https://partner.example.com/oauth/callback" />
        </Field>
      </div>
    </div>
  );
};

const Breadcrumb = ({ items, onRoot }) => (
  <div className="flex items-center gap-2 text-d-fg-3 text-sm mb-2">
    <span className="cursor-pointer hover:text-d-fg-2" onClick={onRoot}>OAuth Apps</span>
    {items.map(i => (
      <span key={i} className="contents">
        <span className="opacity-50">&rsaquo;</span>
        <strong className="text-d-fg-2 font-medium">{i}</strong>
      </span>
    ))}
  </div>
);

// ===== Sorting (same pattern as account-deletions) =====
const SortArrow = ({ active, dir }) => {
  if (!active) return <span className="text-d-fg-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">&uarr;</span>;
  return <span className="text-indigo ml-1">{dir === "asc" ? "↑" : "↓"}</span>;
};
const SortTh = ({ children, colKey, sortCol, sortDir, onSort, ...props }) => (
  <Th className="cursor-pointer select-none group" onClick={() => onSort(colKey)} {...props}>
    {children}
    <SortArrow active={sortCol === colKey} dir={sortDir} />
  </Th>
);

// ===== Story 1: list =====
const ListPage = ({ apps, onOpen, onCreate }) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState("created");
  const [sortDir, setSortDir] = useState("desc");

  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir(col === "created" || col === "connected" ? "desc" : "asc"); }
    setPage(0);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const rows = q ? apps.filter(a => a.name.toLowerCase().includes(q) || a.company.toLowerCase().includes(q)) : apps;
    const key = {
      name: a => a.name.toLowerCase(),
      company: a => a.company.toLowerCase(),
      clientId: a => a.clientId,
      connected: a => a.connected,
      created: a => a.createdTs,
    }[sortCol];
    return [...rows].sort((a, b) => {
      const av = key(a), bv = key(b);
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [apps, search, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const to = Math.min((safePage + 1) * PAGE_SIZE, filtered.length);
  const sortThProps = { sortCol, sortDir, onSort: toggleSort };

  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={["List"]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">OAuth Apps</h1>
        </div>
        {apps.length > 0 && <button className={btnPrimary} onClick={onCreate}><Icon d={ICONS.plus} /> New OAuth app</button>}
      </div>

      <div className="bg-d-card border border-d-border rounded-xl overflow-hidden">
        {apps.length === 0 ? (
          <div className="px-6 py-16 flex flex-col items-center gap-3 text-center text-d-fg-3">
            <span className="w-12 h-12 rounded-full bg-d-card-2 inline-flex items-center justify-center"><Icon d={ICONS.key} size={22} /></span>
            <div className="text-base font-semibold text-d-fg">No OAuth apps yet</div>
            <div className="text-sm max-w-sm">Create an app for a partner so customers can connect it to their Stannp account.</div>
            <button className={`${btnPrimary} mt-2`} onClick={onCreate}><Icon d={ICONS.plus} /> New OAuth app</button>
          </div>
        ) : (
          <>
            <TableToolbar
              searchPlaceholder="Search by name or company..."
              searchValue={search}
              onSearchChange={(v) => { setSearch(v); setPage(0); }}
            />
            <Table>
              <Thead>
                <Tr>
                  <SortTh colKey="name" {...sortThProps}>Name</SortTh>
                  <SortTh colKey="company" {...sortThProps}>Company</SortTh>
                  <SortTh colKey="clientId" {...sortThProps}>Client ID</SortTh>
                  <SortTh colKey="connected" align="right" {...sortThProps}>Connected accounts</SortTh>
                  <SortTh colKey="created" {...sortThProps}>Created</SortTh>
                </Tr>
              </Thead>
              <Tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center gap-3 text-d-fg-3">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>
                        </svg>
                        <div className="text-base font-semibold text-d-fg">No apps match</div>
                        <div className="text-sm">No OAuth apps match "{search}". Try another name or company.</div>
                      </div>
                    </td>
                  </tr>
                ) : pageRows.map(app => (
                  <Tr key={app.id} className="cursor-pointer" onClick={() => onOpen(app.id)}>
                    <Td>
                      <div className={`flex items-center gap-3 ${app.disabled ? "opacity-60" : ""}`}>
                        <AppLogo app={app} />
                        <span className="font-medium">{app.name}</span>
                        {app.disabled && <DisabledBadge />}
                      </div>
                    </Td>
                    <Td className={`text-d-fg-2 ${app.disabled ? "opacity-60" : ""}`}>{app.company}</Td>
                    <Td className={`font-mono text-[12.5px] text-d-fg-3 ${app.disabled ? "opacity-60" : ""}`}>{app.clientId}</Td>
                    <Td align="right" className={`tabular-nums ${app.disabled ? "opacity-60" : ""}`}>{app.connected.toLocaleString("en-GB")}</Td>
                    <Td className={`text-d-fg-2 tabular-nums ${app.disabled ? "opacity-60" : ""}`}>{fmtDate(app.createdTs)}</Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
            <TablePagination
              from={from}
              to={to}
              total={filtered.length}
              page={safePage + 1}
              totalPages={totalPages}
              onPageChange={(p) => setPage(p - 1)}
            />
          </>
        )}
      </div>
    </>
  );
};

// ===== Story 2: create =====
const CreatePage = ({ onCancel, onCreate }) => {
  const [form, setForm] = useState({ name: "", company: "", logo: null, returnUrl: "" });
  const [errors, setErrors] = useState({});

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length === 0) onCreate(form);
  };

  return (
    <>
      <div className="mb-6">
        <Breadcrumb items={["Create"]} onRoot={onCancel} />
        <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">New OAuth app</h1>
      </div>
      <div className="bg-d-card border border-d-border rounded-xl p-6 max-w-3xl">
        {Object.keys(errors).length > 0 && (
          <div className="mb-5"><Warning tone="red">Fix the highlighted fields. The app hasn't been created.</Warning></div>
        )}
        <AppFields form={form} setForm={setForm} errors={errors} />
      </div>
      <div className="flex gap-2.5 mt-6">
        <button className={btnPrimary} onClick={save}>Create</button>
        <button className={btnSecondary} onClick={onCancel}>Cancel</button>
        {/* Prototype only: fills valid values so Create can be clicked straight away */}
        <button
          className={`${btnBase} ml-auto bg-transparent border-dashed border-d-border-2 text-d-fg-3 hover:text-d-fg`}
          onClick={() => { setErrors({}); setForm(DEMO_APP); }}
        >
          Fill form (demo)
        </button>
      </div>
    </>
  );
};

const DEMO_APP = {
  name: "Mailchimp",
  company: "Intuit Mailchimp",
  logo: { colour: "#FFE01B" },
  returnUrl: "https://login.mailchimp.com/oauth2/stannp/callback",
};

// ===== Stories 3 to 5: edit, replace secret, disable =====
const EditPage = ({ app, onBack, onSave, onReplaceSecret, onDisable, onCopy }) => {
  const [form, setForm] = useState({ name: app.name, company: app.company, logo: app.logo, returnUrl: app.returnUrl });
  const [errors, setErrors] = useState({});
  const [modal, setModal] = useState(null); // confirm-secret | confirm-disable

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length === 0) onSave(form);
  };

  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[app.name, "Edit"]} onRoot={onBack} />
          <div className="flex items-center gap-3">
            <AppLogo app={app} size={36} />
            <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">Edit {app.name}</h1>
            {app.disabled && <DisabledBadge />}
          </div>
        </div>
        <div className="flex gap-2.5">
          <button className={btnSecondary} onClick={() => setModal("confirm-secret")}><Icon d={ICONS.key} /> Replace secret</button>
          {!app.disabled && (
            <button className={`${btnBase} bg-d-card border-d-border-2 text-d-red-fg hover:bg-d-red-bg`} onClick={() => setModal("confirm-disable")}>
              <Icon d={ICONS.ban} /> Disable
            </button>
          )}
        </div>
      </div>

      {app.disabled && (
        <div className="mb-5 max-w-3xl">
          <Warning tone="red">This app is disabled. It can't act on any account, and customers can't connect it.</Warning>
        </div>
      )}

      <div className="bg-d-card border border-d-border rounded-xl p-6 max-w-3xl">
        <AppFields form={form} setForm={setForm} errors={errors} />
      </div>

      <div className="bg-d-card border border-d-border rounded-xl p-6 max-w-3xl mt-5 flex flex-col gap-5">
        <h2 className="m-0 text-base font-semibold text-d-fg">Credentials</h2>
        <CopyValue label="Client ID" value={app.clientId} onCopy={onCopy} />
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-d-fg-2">Secret</span>
          <div className="bg-d-bg-2 border border-d-border-2 rounded-md px-3 py-2.5 text-sm text-d-fg-3">
            Never shown after it's issued. Use Replace secret if the partner has lost it or it has leaked.
          </div>
        </div>
        <div className="text-sm text-d-fg-3">
          <span className="text-d-fg font-medium tabular-nums">{app.connected.toLocaleString("en-GB")}</span> connected accounts. Saving changes doesn't disconnect them.
        </div>
      </div>

      <div className="flex gap-2.5 mt-6">
        <button className={btnPrimary} onClick={save}>Save changes</button>
        <button className={btnSecondary} onClick={onBack}>Cancel</button>
      </div>

      {modal === "confirm-secret" && (
        <Modal
          title={`Replace ${app.name}'s secret?`}
          subtitle="The current secret stops working as soon as you confirm."
          onClose={() => setModal(null)}
          footer={<>
            <button className={btnSecondary} onClick={() => setModal(null)}>Cancel</button>
            <button className={btnDanger} onClick={() => { setModal(null); onReplaceSecret(); }}>Replace secret</button>
          </>}
        >
          <Warning>
            {app.company} must switch to the new secret. Until they do, {app.name} can't renew its access to connected accounts. Once they switch, its {app.connected.toLocaleString("en-GB")} connected accounts carry on without reconnecting.
          </Warning>
        </Modal>
      )}

      {modal === "confirm-disable" && (
        <Modal
          title={`Disable ${app.name}?`}
          onClose={() => setModal(null)}
          footer={<>
            <button className={btnSecondary} onClick={() => setModal(null)}>Cancel</button>
            <button className={btnDanger} onClick={() => { setModal(null); onDisable(); }}>Disable</button>
          </>}
        >
          <div className="bg-d-bg-2 border border-d-border rounded-lg px-4 py-3.5 flex justify-between gap-4 text-sm">
            <span className="text-d-fg-3">Connected accounts</span>
            <span className="text-d-fg font-semibold tabular-nums">{app.connected.toLocaleString("en-GB")}</span>
          </div>
          <Warning tone="red">
            {app.connected === 0
              ? `No accounts are connected. Once disabled, ${app.name} can't be connected.`
              : `${app.name} will stop working on ${app.connected === 1 ? "this account" : `all ${app.connected.toLocaleString("en-GB")} accounts`} straight away, and can't be connected again. It disappears from their Connected applications.`}
          </Warning>
        </Modal>
      )}
    </>
  );
};

// Shown once after create or replace secret
const SecretModal = ({ reveal, onDone, onCopy }) => (
  <Modal
    title={reveal.kind === "created" ? `${reveal.app.name} created` : `New secret for ${reveal.app.name}`}
    subtitle={reveal.kind === "created" ? "Send these to the partner securely." : "Send this to the partner securely."}
    footer={<button className={btnPrimary} onClick={onDone}>I've copied it</button>}
  >
    <Warning>Copy the secret now. It won't be shown again.</Warning>
    {reveal.kind === "created" && <CopyValue label="Client ID" value={reveal.app.clientId} onCopy={onCopy} />}
    <CopyValue label="Secret" value={reveal.secret} onCopy={onCopy} />
  </Modal>
);

// ===== Main component =====
const OAuthAppsPrototype = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scenario, setScenario] = useState("several");
  const [apps, setApps] = useState(SEED_APPS);
  const [reveal, setReveal] = useState(null); // { kind, app, secret }
  const [toast, setToast] = useState(null);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(null), 3000); };
  const onCopy = (label) => showToast(`${label} copied`);

  const isCreate = /\/oauth-apps\/create/.test(location.pathname);
  const editMatch = location.pathname.match(/\/oauth-apps\/(\d+)\/edit/);
  const editing = editMatch ? apps.find(a => a.id === Number(editMatch[1])) : null;

  const toList = () => navigate('/oauth-apps');
  const changeScenario = (id) => {
    setScenario(id);
    setApps(id === "none" ? [] : SEED_APPS);
    setReveal(null);
    toList();
  };

  const updateApp = (id, patch) => setApps(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a));

  const create = (form) => {
    const app = {
      id: Math.max(0, ...apps.map(a => a.id)) + 1,
      name: form.name.trim(),
      company: form.company.trim(),
      logo: form.logo,
      returnUrl: form.returnUrl.trim(),
      clientId: newClientId(),
      connected: 0,
      createdTs: Date.now(),
      disabled: false,
    };
    setApps(prev => [...prev, app]);
    setReveal({ kind: "created", app, secret: newSecret() });
    navigate(`/oauth-apps/${app.id}/edit`);
  };

  let page;
  if (isCreate) {
    page = <CreatePage onCancel={toList} onCreate={create} />;
  } else if (editing) {
    page = (
      <EditPage
        key={editing.id}
        app={editing}
        onBack={toList}
        onCopy={onCopy}
        onSave={(form) => {
          updateApp(editing.id, { name: form.name.trim(), company: form.company.trim(), logo: form.logo, returnUrl: form.returnUrl.trim() });
          showToast("Saved. Customers see the change next time they connect or open Connected applications.");
        }}
        onReplaceSecret={() => setReveal({ kind: "replaced", app: editing, secret: newSecret() })}
        onDisable={() => { updateApp(editing.id, { disabled: true }); showToast(`${editing.name} disabled`); }}
      />
    );
  } else {
    page = <ListPage key={scenario} apps={apps} onOpen={(id) => navigate(`/oauth-apps/${id}/edit`)} onCreate={() => navigate('/oauth-apps/create')} />;
  }

  return (
    <div className="font-sans text-d-fg bg-d-bg antialiased">
      <ScenarioBar scenarios={SCENARIOS} scenario={scenario} onChange={changeScenario} />
      <div className="grid grid-cols-[264px_1fr] min-h-full bg-d-bg">
        <TopBar />
        <SideNav active="OAuth Apps" />
        <main className="px-8 pt-6 pb-10">{page}</main>
      </div>
      {reveal && <SecretModal reveal={reveal} onCopy={onCopy} onDone={() => setReveal(null)} />}
      {toast && <Toast message={toast} />}
    </div>
  );
};

OAuthAppsPrototype.meta = {
  id: 'oauth-apps',
  label: 'OAuth Apps',
  description: 'Developers list, create and edit partner OAuth apps, replace secrets and disable apps',
  path: '/oauth-apps',
  status: 'wip',
};

export default OAuthAppsPrototype;
