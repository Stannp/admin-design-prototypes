import { useState, useMemo } from 'react';
import { Table, Thead, Tbody, Tr, Th, Td, TableToolbar } from '../../shell/Table';
import {
  Icon, ICONS, btnPrimary, btnSecondary, btnGreen, btnDemo, Pill, Card, Field, Input, Select, Notice, Breadcrumb, fmtDate,
} from './ui';

const SUPPLIER_FOLDER = { UK: "UK mailing house", US: "US print partner", CA: "US print partner" };

// ---- Format Templates list ----
export function FormatList({ formats, onCreate }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const rows = useMemo(() => formats
    .filter(f => !region || f.region === region)
    .filter(f => !search || (f.code + " " + f.name).toLowerCase().includes(search.toLowerCase())),
  [formats, search, region]);
  return (
    <>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Breadcrumb items={[{ label: "Format Templates" }, { label: "List" }]} />
          <h1 className="m-0 text-3xl font-bold tracking-tight text-d-fg">Format Templates</h1>
        </div>
        <button className={btnPrimary} onClick={onCreate}><Icon d={ICONS.plus} /> New format</button>
      </div>
      <div className="bg-d-card border border-d-border rounded-xl overflow-hidden">
        <TableToolbar
          searchPlaceholder="Search by code or name..."
          searchValue={search}
          onSearchChange={setSearch}
          filters={[{ label: "All regions", options: ["All regions", "UK", "US", "CA"], value: region || "All regions", onChange: (v) => setRegion(v === "All regions" ? "" : v) }]}
        />
        <Table>
          <Thead><Tr><Th>Code</Th><Th>Name</Th><Th>Region</Th><Th>Who can use it</Th><Th>Available in</Th><Th>Updated</Th></Tr></Thead>
          <Tbody>
            {rows.map(f => (
              <Tr key={f.code}>
                <Td><code className="font-mono text-[12.5px]">{f.code}</code> {f.isNew && <Pill tone="indigo">New</Pill>}</Td>
                <Td className="text-d-fg-2">{f.name}</Td>
                <Td>{f.region}</Td>
                <Td>{f.type === "custom" ? <Pill tone="orange">Staff only</Pill> : <Pill tone="neutral">Customers and staff</Pill>}</Td>
                <Td className="text-d-fg-2 text-sm">{f.folders.map(x => x === "Default" ? "Testing" : `${x} (production)`).join(", ")}</Td>
                <Td className="text-d-fg-2 tabular-nums">{fmtDate(f.updated)}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </div>
    </>
  );
}

// The New format page lives in formatForm.jsx
export { NewFormat } from './formatForm';
