import { Spinner } from './Spinner';

export default function Table({ columns, rows, actions, isLoading = false }) {
  return (
    <div className=" overflow-x-auto border rounded-lg">
      <table className="min-w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-2 font-medium">
                {col.label}
              </th>
            ))}
            {actions && <th className="px-4 py-2">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row._id ?? row.id ?? i} className="border-t hover:bg-gray-50">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-2">
                  {row[col.key]}
                </td>
              ))}
              {actions && <td className="px-4 py-2">{actions(row)}</td>}
            </tr>
          ))}
          {isLoading ? (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-6">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500" role="status">
                  <Spinner size="sm" />
                  Loading records…
                </div>
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-6 text-center text-gray-400">
                No records yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}