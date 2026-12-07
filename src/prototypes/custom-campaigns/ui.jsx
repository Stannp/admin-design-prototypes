import ReactDOM from 'react-dom';

export const Icon = ({ d, size = 14, stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
export const ICONS = {
  close: "M6 6l12 12M18 6l-12 12",
  plus: "M12 5v14M5 12h14",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  warn: "M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  check: "M20 6L9 17l-5-5",
  mail: "M4 4h16v16H4zM4 6l8 7 8-7",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  flask: "M9 3h6M10 3v6L4 19a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3L14 9V3",
};

export const btnBase = "inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-md font-sans font-semibold text-sm border cursor-pointer transition-[filter,background] disabled:opacity-40 disabled:cursor-not-allowed";
export const btnPrimary = `${btnBase} border-transparent bg-indigo text-white hover:bg-indigo-hover`;
export const btnOrange = `${btnBase} border-transparent bg-orange text-white hover:brightness-110`;
export const btnGreen = `${btnBase} border-transparent bg-green text-white hover:brightness-110`;
export const btnSecondary = `${btnBase} bg-d-card text-d-fg-2 border-d-border-2 hover:bg-d-card-hover hover:text-d-fg`;
export const btnDanger = `${btnBase} bg-d-card border-d-border-2 text-d-red-fg hover:bg-d-red-bg`;
export const btnDemo = `${btnBase} bg-transparent border-dashed border-d-border-2 text-d-fg-3 hover:text-d-fg`;

const PILL = {
  green: "bg-d-green-bg text-d-green-fg", red: "bg-d-red-bg text-d-red-fg", yellow: "bg-d-yellow-bg text-d-yellow-fg",
  indigo: "bg-d-indigo-bg text-d-indigo-fg", orange: "bg-d-orange-bg text-d-orange-fg", neutral: "bg-d-neutral-bg text-d-neutral-fg",
};
export const Pill = ({ tone = "neutral", children }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold leading-snug whitespace-nowrap ${PILL[tone]}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current" />{children}
  </span>
);

export const STATUS_TONE = {
  "Draft": "neutral",
  "Scheduled": "green", "Complete": "neutral",
};

export const Card = ({ title, action, children, className = "" }) => (
  <div className={`bg-d-card border border-d-border rounded-xl ${className}`}>
    {title && (
      <div className="flex items-center justify-between px-6 py-4 border-b border-d-border">
        <h2 className="m-0 text-base font-semibold text-d-fg">{title}</h2>
        {action}
      </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);

export const Field = ({ label, required, hint, error, children, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && <label className="text-xs font-semibold text-d-fg-2">{label}{required && <span className="text-d-red-fg ml-0.5">*</span>}</label>}
    {children}
    {error ? <span className="text-xs text-d-red-fg">{error}</span> : hint && <span className="text-xs text-d-fg-3">{hint}</span>}
  </div>
);
const inputCls = (invalid) => `font-sans bg-d-bg-2 border rounded-md text-d-fg px-3 py-2.5 text-sm w-full transition-[border-color,box-shadow] outline-none placeholder:text-d-fg-4 focus:ring-[3px] ${invalid ? "border-d-red-fg focus:ring-red/20" : "border-d-border-2 focus:border-indigo focus:ring-indigo/20"}`;
export const Input = ({ invalid, className = "", ...p }) => (
  <input className={`${inputCls(invalid)} [color-scheme:dark] ${p.type === "date" ? "cursor-pointer" : ""} ${className}`}
    onClick={p.type === "date" ? (e) => { try { e.currentTarget.showPicker?.(); } catch { /* not supported */ } } : undefined}
    {...p} />
);

// Keeps only the errors that are still true, so a field's red clears as soon as it's fixed
export const pruneErrors = (errors, fresh) => {
  const out = {};
  Object.keys(errors).forEach(k => {
    if (!fresh[k]) return;
    if (typeof errors[k] === "object" && typeof fresh[k] === "object") {
      const inner = pruneErrors(errors[k], fresh[k]);
      if (Object.keys(inner).length) out[k] = inner;
    } else out[k] = fresh[k];
  });
  return out;
};
export const Select = ({ invalid, children, ...p }) => <select className={inputCls(invalid)} {...p}>{children}</select>;
export const Textarea = ({ invalid, className = "", ...p }) => <textarea className={`${inputCls(invalid)} ${className}`} {...p} />;

export const Notice = ({ tone = "orange", icon = ICONS.warn, children }) => {
  const t = { orange: "bg-d-orange-bg text-d-orange-fg", red: "bg-d-red-bg text-d-red-fg", indigo: "bg-d-indigo-bg text-d-indigo-fg", green: "bg-d-green-bg text-d-green-fg", yellow: "bg-d-yellow-bg text-d-yellow-fg" }[tone];
  return (
    <div className={`flex gap-3 rounded-lg px-4 py-3 text-sm leading-snug ${t}`}>
      <span className="shrink-0 mt-0.5"><Icon d={icon} size={16} /></span>
      <div className="flex-1">{children}</div>
    </div>
  );
};

export const Breadcrumb = ({ items }) => (
  <div className="flex items-center gap-2 text-d-fg-3 text-sm mb-2">
    {items.map((it, i) => (
      <span key={i} className="contents">
        {i > 0 && <span className="opacity-50">&rsaquo;</span>}
        {it.onClick ? <span className="cursor-pointer hover:text-d-fg-2" onClick={it.onClick}>{it.label}</span>
          : <strong className="text-d-fg-2 font-medium">{it.label}</strong>}
      </span>
    ))}
  </div>
);

export const Modal = ({ title, subtitle, onClose, children, footer }) => ReactDOM.createPortal(
  <div className="font-sans text-d-fg antialiased fixed inset-0 z-[100] bg-black/55 backdrop-blur-md flex items-start justify-center pt-16 px-6 pb-6 overflow-y-auto animate-[va-fade-in_0.14s_ease-out]" onClick={onClose}>
    <div className="bg-d-card border border-d-border-2 rounded-xl w-full max-w-lg shadow-[0_24px_64px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden animate-[va-modal-in_0.18s_cubic-bezier(.2,.7,.3,1)]" onClick={e => e.stopPropagation()}>
      <header className="flex items-start gap-4 px-6 pt-5 pb-4 border-b border-d-border">
        <div className="flex-1 min-w-0">
          <h2 className="m-0 text-base font-semibold text-d-fg">{title}</h2>
          {subtitle && <p className="mt-1 mb-0 text-sm text-d-fg-3 leading-snug">{subtitle}</p>}
        </div>
        <button className="shrink-0 w-8 h-8 rounded-md bg-transparent border-none cursor-pointer text-d-fg-3 inline-flex items-center justify-center hover:bg-d-card-2 hover:text-d-fg" onClick={onClose}>
          <Icon d={ICONS.close} size={16} />
        </button>
      </header>
      <div className="px-6 py-5">{children}</div>
      {footer && <footer className="flex justify-end gap-2.5 px-6 py-4 border-t border-d-border bg-d-bg-2">{footer}</footer>}
    </div>
  </div>,
  document.body
);

// Key/value row used on summaries
export const KV = ({ k, children }) => (
  <div className="grid grid-cols-[180px_1fr] gap-4 py-2.5 border-b border-d-border last:border-b-0 text-sm">
    <span className="text-d-fg-3">{k}</span>
    <span className="text-d-fg">{children}</span>
  </div>
);

export const money = (cur, n) => `${cur}${Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtDate = (iso) => iso ? new Date(iso + (iso.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const nowStamp = () => new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Looks greyed out while something is missing, but stays clickable: clicking then shows the
// errors and scrolls to the first one. The note beside it says what's still needed.
export const scrollToFirstError = () => setTimeout(() => {
  document.querySelector(".border-d-red-fg")?.scrollIntoView({ behavior: "smooth", block: "center" });
}, 50);
export const GatedButton = ({ missing = [], onClick, children, className, readyClass }) => (
  <span className="inline-flex items-center gap-3">
    <button onClick={onClick} aria-disabled={missing.length > 0}
      className={missing.length > 0 ? `${btnBase} bg-d-card-2 text-d-fg-4 border-d-border-2 hover:text-d-fg-3` : (readyClass || className)}>
      {children}
    </button>
    {missing.length > 0 && <span className="text-xs text-d-fg-3">Still needed: {missing.join(", ")}</span>}
  </span>
);
