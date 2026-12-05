import { useCallback, useEffect, useState } from 'react';
import { getDecisions, saveDecisions } from '../../../api/promotion.api';
import { apiError } from '../../../api/axios';
import Button from '../../../components/common/Button';
import { Spinner } from '../../../components/common/Spinner';

// Students who did not pass (or whose class skipped Third Term and is set to "decide manually").
export default function Decisions() {
  const [students, setStudents] = useState(null);
  const [session, setSession] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await getDecisions();
      setStudents(data.students);
      setSession(data.session);
    } catch (err) {
      setError(apiError(err, 'Could not load the students.'));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const send = async (items) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await saveDecisions(items);
      setStudents(data.students);
    } catch (err) {
      setError(apiError(err, 'Could not save the decision.'));
    } finally {
      setBusy(false);
    }
  };

  // clicking the choice that is already selected clears it
  const choose = (s, decision) => send([{ studentId: s.id, decision: s.decision === decision ? 'clear' : decision }]);
  const undecided = (students || []).filter((s) => !s.decision);
  const all = (decision) => send(undecided.map((s) => ({ studentId: s.id, decision })));

  if (!students && !error) return <div className="flex items-center gap-2 text-sm text-gray-500" role="status"><Spinner size="sm" />Loading students…</div>;

  const btn = (s, decision, label, activeCls) => (
    <button
      disabled={busy}
      onClick={() => choose(s, decision)}
      className={`px-3 py-1 text-xs rounded-md border transition-colors disabled:opacity-50 ${
        s.decision === decision ? activeCls : 'bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        These students did not reach the pass average in {session || 'this session'}. Choose <strong>Promote</strong> to move them up
        or <strong>Repeat</strong> to keep them in their class. Every one needs a choice before the new session can start.
      </p>
      {error && <p className="text-sm text-red-700 bg-red-50 rounded-md px-3 py-2">{error}</p>}

      {students && students.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">{undecided.length} without a choice</span>
          <Button variant="outline" disabled={busy || !undecided.length} onClick={() => all('promote')}>Promote all undecided</Button>
          <Button variant="outline" disabled={busy || !undecided.length} onClick={() => all('repeat')}>Repeat all undecided</Button>
        </div>
      )}

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-gray-100 text-gray-600">
            <tr>{['Student', 'Student ID', 'Class', 'Arm', 'Average', 'Decision'].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {(students || []).map((s) => (
              <tr key={s.id} className="border-t">
                <td className="px-4 py-2">{s.name}</td>
                <td className="px-4 py-2">{s.studentId}</td>
                <td className="px-4 py-2">{s.class}</td>
                <td className="px-4 py-2">{s.arm}</td>
                <td className="px-4 py-2">{s.average}%</td>
                <td className="px-4 py-2 flex gap-2">
                  {btn(s, 'promote', 'Promote', 'bg-emerald-600 text-white border-emerald-600')}
                  {btn(s, 'repeat', 'Repeat', 'bg-amber-500 text-white border-amber-500')}
                </td>
              </tr>
            ))}
            {students && students.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Nobody needs a decision. Everyone passed.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}