import { useMemo, useState } from "react";
import { InputField } from "./InputField";
import { ChevronUp, ChevronDown, Loader2 } from "lucide-react";

interface Column<T> {
  key: string;
  title: string;
  dataIndex: keyof T;
  sortable?: boolean;
  render?: (value: unknown, record: T, index: number) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  selectable?: boolean;
  onRowSelect?: (selectedRows: T[]) => void;
  className?: string;
  emptyMessage?: string;
}

type SortDirection = "asc" | "desc" | null;

const DataTable = <T extends Record<string, unknown>>({
  data,
  columns,
  loading = false,
  selectable = false,
  onRowSelect,
  className = "",
  emptyMessage = "No data available",
}: DataTableProps<T>) => {
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: SortDirection;
  }>({ key: null, direction: null });

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key!];
      const bVal = b[sortConfig.key!];

      // string/number-safe compare
      const aStr = (aVal ?? "").toString().toLowerCase();
      const bStr = (bVal ?? "").toString().toLowerCase();
      if (aStr < bStr) return sortConfig.direction === "asc" ? -1 : 1;
      if (aStr > bStr) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const handleSort = (columnKey: keyof T) => {
    setSortConfig((current) => {
      if (current.key === columnKey) {
        return {
          key: columnKey,
          direction:
            current.direction === "asc"
              ? "desc"
              : current.direction === "desc"
              ? null
              : "asc",
        };
      } else {
        return { key: columnKey, direction: "asc" };
      }
    });
  };

  const handleRowSelect = (row: T, isSelected: boolean) => {
    const newSelectedRows = isSelected
      ? [...selectedRows, row]
      : selectedRows.filter((r) => r !== row);

    setSelectedRows(newSelectedRows);
    onRowSelect?.(newSelectedRows);
  };

  const handleSelectAll = (isSelected: boolean) => {
    const newSelectedRows = isSelected ? [...sortedData] : [];
    setSelectedRows(newSelectedRows);
    onRowSelect?.(newSelectedRows);
  };

  const isRowSelected = (row: T) => selectedRows.includes(row);
  const isAllSelected =
    selectedRows.length === sortedData.length && sortedData.length > 0;
  const isIndeterminate =
    selectedRows.length > 0 && selectedRows.length < sortedData.length;

  // Loading state
  if (loading) {
    return (
      <div className={`rounded-xl border border-gray-200 bg-white p-8 shadow-sm ${className}`}>
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            <span className="text-gray-600">Loading…</span>
          </div>
        </div>

        {/* skeleton rows */}
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (!data.length) {
    return (
      <div className={`rounded-xl border bg-white p-10 text-center ${className}`}>
        <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-gray-100" />
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}>
      {/* Desktop / tablet table */}
      <div className="hidden sm:block">
        {/* Make wide tables scroll horizontally on small screens */}
        <div className="max-h-[64vh] overflow-auto">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-full border-separate border-spacing-0 text-sm">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b">
                  {selectable && (
                    <th className="w-12 px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = isIndeterminate;
                        }}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        aria-label="Select all rows"
                      />
                    </th>
                  )}
                  {columns.map((column) => {
                    const activeAsc =
                      sortConfig.key === column.dataIndex && sortConfig.direction === "asc";
                    const activeDesc =
                      sortConfig.key === column.dataIndex && sortConfig.direction === "desc";
                    return (
                      <th
                        key={column.key}
                        className={`px-4 py-3 text-left font-semibold text-gray-700 ${
                          column.sortable ? "cursor-pointer select-none" : ""
                        }`}
                        onClick={column.sortable ? () => handleSort(column.dataIndex) : undefined}
                        scope="col"
                      >
                        <div className="flex items-center gap-1">
                          <span className="whitespace-nowrap">{column.title}</span>
                          {column.sortable && (
                            <span className="flex flex-col leading-none">
                              <ChevronUp
                                className={`h-3 w-3 ${
                                  activeAsc ? "text-blue-600" : "text-gray-400"
                                }`}
                              />
                              <ChevronDown
                                className={`-mt-1 h-3 w-3 ${
                                  activeDesc ? "text-blue-600" : "text-gray-400"
                                }`}
                              />
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedData.map((row, index) => {
                  const selected = isRowSelected(row);
                  return (
                    <tr
                      key={index}
                      className={`border-b transition-colors hover:bg-gray-50 ${
                        selected ? "bg-blue-50/50" : "odd:bg-gray-50/30"
                      }`}
                    >
                      {selectable && (
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={(e) => handleRowSelect(row, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            aria-label={`Select row ${index + 1}`}
                          />
                        </td>
                      )}
                      {columns.map((column) => (
                        <td key={column.key} className="px-4 py-3 text-gray-900">
                          {column.render
                            ? column.render(row[column.dataIndex], row, index)
                            : String(row[column.dataIndex] ?? "-")}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile card layout */}
      <div className="sm:hidden">
        <ul className="divide-y divide-gray-200">
          {sortedData.map((row, index) => {
            const selected = isRowSelected(row);
            return (
              <li
                key={index}
                className={`p-4 transition-colors ${selected ? "bg-blue-50/50" : "bg-white"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {/* first column as title */}
                    <p className="truncate text-base font-semibold text-gray-900">
                      {columns[0].render
                        ? columns[0].render(row[columns[0].dataIndex], row, index)
                        : String(row[columns[0].dataIndex] ?? "-")}
                    </p>

                    {/* the rest as labeled rows */}
                    <dl className="mt-2 space-y-1 text-sm">
                      {columns.slice(1).map((c) => (
                        <div key={c.key} className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">{c.title}:</dt>
                          <dd className="truncate text-gray-900">
                            {c.render
                              ? c.render(row[c.dataIndex], row, index)
                              : String(row[c.dataIndex] ?? "-")}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {selectable && (
                    <div className="pl-2">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(e) => handleRowSelect(row, e.target.checked)}
                        className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        aria-label={`Select row ${index + 1}`}
                      />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

// ============================================================================
// Demo Component
// ============================================================================

const ComponentDemo: React.FC = () => {
  const [inputValue, setInputValue] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  const [selectedTableRows, setSelectedTableRows] = useState<unknown[]>([]);
  const [isTableLoading, setIsTableLoading] = useState(false);

  const sampleData = [
    { id: 1, name: "John Doe", email: "john@example.com", role: "Admin", status: "Active", joinDate: "2023-01-15" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", role: "User", status: "Active", joinDate: "2023-02-20" },
    { id: 3, name: "Bob Johnson", email: "bob@example.com", role: "User", status: "Inactive", joinDate: "2023-01-10" },
    { id: 4, name: "Alice Brown", email: "alice@example.com", role: "Moderator", status: "Active", joinDate: "2023-03-05" },
    { id: 5, name: "Charlie Wilson", email: "charlie@example.com", role: "User", status: "Active", joinDate: "2023-02-28" },
  ];

  const tableColumns: Column<(typeof sampleData)[number]>[] = [
    { key: "name", title: "Name", dataIndex: "name", sortable: true },
    { key: "email", title: "Email", dataIndex: "email", sortable: true },
    {
      key: "role",
      title: "Role",
      dataIndex: "role",
      sortable: true,
      render: (value) => {
        const role = value as string;
        return (
          <span
            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
              role === "Admin"
                ? "bg-purple-100 text-purple-800"
                : role === "Moderator"
                ? "bg-blue-100 text-blue-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {role}
          </span>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      sortable: true,
      render: (value) => {
        const status = value as string;
        return (
          <span
            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
              status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {status}
          </span>
        );
      },
    },
    { key: "joinDate", title: "Join Date", dataIndex: "joinDate", sortable: true },
  ];

  const toggleTableLoading = () => {
    setIsTableLoading(true);
    setTimeout(() => setIsTableLoading(false), 1400);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 p-4 sm:p-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          React Component Library
        </h1>
        <p className="text-gray-600">
          InputField &amp; DataTable with TypeScript and Tailwind CSS
        </p>
      </div>

      {/* InputField Demo */}
      <section>
        <h2 className="mb-6 text-xl font-semibold text-gray-800 sm:text-2xl">InputField Component</h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Variants */}
          <div className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">
            <h3 className="text-lg font-medium text-gray-700">Variants</h3>
            <InputField
              label="Outlined (Default)"
              placeholder="Enter text…"
              variant="outlined"
              helperText="This is the default outlined variant"
            />
            <InputField
              label="Filled"
              placeholder="Enter text…"
              variant="filled"
              helperText="Filled variant with background"
            />
            <InputField
              label="Ghost"
              placeholder="Enter text…"
              variant="ghost"
              helperText="Ghost variant with bottom border"
            />
          </div>

          {/* Sizes */}
          <div className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">
            <h3 className="text-lg font-medium text-gray-700">Sizes</h3>
            <InputField label="Small" placeholder="Small input…" size="sm" />
            <InputField label="Medium (Default)" placeholder="Medium input…" size="md" />
            <InputField label="Large" placeholder="Large input…" size="lg" />
          </div>

          {/* States */}
          <div className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">
            <h3 className="text-lg font-medium text-gray-700">States</h3>
            <InputField
              label="Normal"
              placeholder="Normal state…"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              showClearButton
            />
            <InputField
              label="Disabled"
              placeholder="Disabled state…"
              disabled
              value="Disabled input"
            />
            <InputField label="Loading" placeholder="Loading state…" loading />
            <InputField
              label="Error State"
              placeholder="Invalid input…"
              invalid
              errorMessage="This field is required"
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="mt-8 rounded-xl border bg-white p-4 shadow-sm sm:max-w-md">
          <h3 className="mb-4 text-lg font-medium text-gray-700">Password Input</h3>
          <InputField
            label="Password"
            type="password"
            placeholder="Enter your password…"
            value={passwordValue}
            onChange={(e) => setPasswordValue(e.target.value)}
            showPasswordToggle
            showClearButton
            helperText="Password with toggle visibility and clear button"
          />
        </div>
      </section>

      {/* DataTable Demo */}
      <section>
        <h2 className="mb-6 text-xl font-semibold text-gray-800 sm:text-2xl">DataTable Component</h2>

        <div className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={toggleTableLoading}
              className="rounded-md bg-blue-600 px-4 py-2 text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Toggle Loading
            </button>
            <div className="text-sm text-gray-600">Selected rows: {selectedTableRows.length}</div>
          </div>

          {/* Main Table */}
          <DataTable
            data={sampleData}
            columns={tableColumns}
            loading={isTableLoading}
            selectable
            onRowSelect={setSelectedTableRows as (rows: (typeof sampleData)[number][]) => void}
            className="shadow-sm"
          />

          {/* Empty State Demo */}
          <div>
            <h3 className="mb-4 text-lg font-medium text-gray-700">Empty State</h3>
            <DataTable
              data={[]}
              columns={tableColumns}
              emptyMessage="No users found"
              className="shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* Documentation */}
      <section className="rounded-xl border bg-gray-50 p-6">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">Component Features</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-lg font-medium text-gray-700">InputField</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Multiple variants: outlined, filled, ghost</li>
              <li>• Three sizes: small, medium, large</li>
              <li>• Validation states with error messages</li>
              <li>• Loading state with spinner</li>
              <li>• Password toggle functionality</li>
              <li>• Clear button option</li>
              <li>• Full accessibility support</li>
              <li>• TypeScript interfaces</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-lg font-medium text-gray-700">DataTable</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Generic TypeScript support</li>
              <li>• Column sorting with indicators</li>
              <li>• Row selection (single/multiple)</li>
              <li>• Loading and empty states</li>
              <li>• Custom cell rendering</li>
              <li>• Responsive table → mobile cards</li>
              <li>• ARIA labels for accessibility</li>
              <li>• Hover, zebra & selection styling</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComponentDemo;
