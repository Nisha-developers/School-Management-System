import { useEffect, useMemo, useRef, useState } from 'react';
import { getIdChanges } from '../../../api/promotion.api';
import { apiError } from '../../../api/axios';
import { usePrint } from '../../../components/Print/usePrint';
import Button from '../../../components/common/Button';
import { Spinner } from '../../../components/common/Spinner';

const OUTCOME = { promoted: 'Promoted', repeated: 'Repeating', graduated: 'Graduated' };
const where = (s) => [s.toClass, s.toArm].filter(Boolean).join(' ')

// After a promotion every student has a new Student ID. Print this list and give each class theirs.
export default function NewIds() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [cls, setCls] = useState('');
  const sheet = useRef(null);
  const { print } = usePrint();

  useEffect(() => {
    getIdChanges().then(({ data: d }) => setData(d)).catch((err) => setError(apiError(err, 'Could not load the list.')));
  }, []);

  const classes = useMemo(() => [...new Set((data?.students || []).map((s) => s.toClass || s.fromClass))], [data]);
  const rows = (data?.students || []).filter((s) => !cls || (s.toClass || s.fromClass) === cls);

  if (error) return <p className="text-sm text-red-700 bg-red-50 rounded-md px-3 py-2">{error}</p>;
  if (!data) return <div className="flex items-center gap-2 text-sm text-gray-500" role="status"><Spinner size="sm" />Loading ID changes…</div>;
  if (!data.batch) return <p className="text-sm text-gray-500">No new session has been started yet, so there are no ID changes.</p>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Passwords did not change. Only the Student ID did. The old ID no longer works.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <select className="border rounded-md px-2 py-1.5 text-sm bg-white" value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">All classes</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button onClick={() => print(sheet.current)}>Print list</Button>
      </div>

      <div ref={sheet} className="bg-white p-4">
        <h2 className="text-base font-semibold mb-1">Student ID changes</h2>
        <p className="text-xs text-gray-500 mb-3">{data.batch.fromSession} to {data.batch.toSession}{cls ? ` · ${cls}` : ''}</p>
        <table className="min-w-full text-sm text-left border">
          <thead className="bg-gray-100 text-gray-600">
            <tr>{['Student', 'Old ID', 'New ID', 'Class', 'Result'].map((h) => <th key={h} className="px-3 py-2 font-medium border">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.oldId}>
                <td className="px-3 py-1.5 border">{s.name}</td>
                <td className="px-3 py-1.5 border">{s.oldId}</td>
                <td className="px-3 py-1.5 border font-medium">{s.newId || '(graduated: same ID)'}</td>
                                <td className="px-3 py-1.5 border">{s.result || OUTCOME[s.outcome] || s.outcome}</td>
                                <td className="px-3 py-1.5 border">{s.result || OUTCOME[s.outcome] || s.outcome}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="px-3 py-4 text-center text-gray-400 border">Nobody in this class.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}