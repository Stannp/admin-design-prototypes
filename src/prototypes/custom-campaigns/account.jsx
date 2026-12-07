import TabStrip from '../../shell/TabStrip';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../shell/Table';
import { Icon, ICONS, btnPrimary, Pill, STATUS_TONE, Breadcrumb, money, fmtDate } from './ui';

// A cut-down View Account page: only the Bulk Mailers and Templates tabs work in this prototype
export default function AccountPage({ account, campaigns, templates, tab, setTab, onNew, onOpen, onNewTemplate }) {
  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[{ label: "Accounts" }, { label: "View" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">{account.name}</h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-d-fg-3">
            <span>#{account.id}</span><span className="opacity-50">·</span>
            <span>{account.region}</span><span className="opacity-50">·</span>
            <span>{account.plan} plan</span>
          </div>
        </div>
      </div>

      <TabStrip tabs={["Overview", "Bulk Mailers", "Templates", "Users", "Audit Log"]} active={tab} onChange={setTab} />

      {tab === "Templates" ? (
        <div className="bg-d-card border border-d-border rounded-xl overflow-hidden mt-5">
          <div className="flex items-center justify-between px-6 py-5 border-b border-d-border">
            <div>
              <span className="text-lg font-semibold text-d-fg">Templates</span>
              <p className="m-0 mt-1 text-sm text-d-fg-3">Templates the customer can use for their own Bulk Mailers, including ones Pre-production set up for them.</p>
            </div>
            <button className={btnPrimary} onClick={onNewTemplate}><Icon d={ICONS.plus} /> New template</button>
          </div>
          <Table>
            <Thead><Tr><Th>ID</Th><Th>Name</Th><Th>Format</Th><Th>Variables</Th><Th>Set up by</Th><Th>Updated</Th></Tr></Thead>
            <Tbody>
              {templates.map(t => (
                <Tr key={t.id}>
                  <Td className="tabular-nums text-d-fg-3">{t.id}</Td>
                  <Td className="font-medium">{t.name}</Td>
                  <Td><code className="font-mono text-[12.5px] text-d-fg-2">{t.format}</code></Td>
                  <Td className="text-xs text-d-fg-3">{t.variables.map(v => `{${v}}`).join(" ") || "—"}</Td>
                  <Td className="text-d-fg-2">{t.by ? <span className="inline-flex items-center gap-1.5">{t.by} <Pill tone="indigo">Staff</Pill></span> : "Customer"}</Td>
                  <Td className="tabular-nums text-d-fg-2">{fmtDate(t.updated)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </div>
      ) : tab !== "Bulk Mailers" ? (
        <div className="bg-d-card border border-d-border rounded-xl px-6 py-14 text-center text-sm text-d-fg-3 mt-5">Not part of this prototype. Open the Bulk Mailers or Templates tab.</div>
      ) : (
        <div className="bg-d-card border border-d-border rounded-xl overflow-hidden mt-5">
          <div className="flex items-center justify-between px-6 py-5 border-b border-d-border">
            <div>
              <span className="text-lg font-semibold text-d-fg">Bulk Mailers</span>
              <p className="m-0 mt-1 text-sm text-d-fg-3">Bulk Mailers the customer made, and ones Pre-production set up for them.</p>
            </div>
            <button className={btnPrimary} onClick={onNew}><Icon d={ICONS.plus} /> New Bulk Mailer</button>
          </div>
          <Table>
            <Thead><Tr><Th>ID</Th><Th>Name</Th><Th>Format</Th><Th>Set up by</Th><Th>Status</Th><Th align="right">Recipients</Th><Th align="right">Price</Th><Th>Dispatch</Th></Tr></Thead>
            <Tbody>
              {campaigns.map(c => (
                <Tr key={c.id} className={c.by ? "cursor-pointer" : ""} onClick={() => c.by && onOpen(c.id)}>
                  <Td className="tabular-nums text-d-fg-3">{c.id}</Td>
                  <Td className="font-medium">{c.name}</Td>
                  <Td><code className="font-mono text-[12.5px] text-d-fg-2">{c.format}</code></Td>
                  <Td className="text-d-fg-2">{c.by ? <span className="inline-flex items-center gap-1.5">{c.by} <Pill tone="indigo">Staff</Pill></span> : "Customer"}</Td>
                  <Td><span className="inline-flex items-center gap-1.5"><Pill tone={STATUS_TONE[c.status]}>{c.status}</Pill>{c.status === "Draft" && <span className="text-[11px] text-d-fg-4">Hidden from customer</span>}</span></Td>
                  <Td align="right" className="tabular-nums">{c.recipients.toLocaleString("en-GB")}</Td>
                  <Td align="right" className="tabular-nums">{money(account.currency, c.price ?? c.cost)}</Td>
                  <Td className="tabular-nums text-d-fg-2">{fmtDate(c.sendDate)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </div>
      )}
    </>
  );
}
