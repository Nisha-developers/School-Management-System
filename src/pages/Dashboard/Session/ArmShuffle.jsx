import { useState } from 'react';
import Button from '../../../components/common/Button';

// One card per class that students are moving into and that has two or more arms.
// The Super Admin either keeps every student's own arm, or spreads the students evenly over the arms they tick.
function ClassCard({ it, busy, onShuffle, onKeep }) {
  const [warning, setWarning] = useState('');
  const allArmIds = it.arms.map((a) => a.id);

  const toggle = (armId) => {
    const has = it.selectedArmIds.includes(armId);
    const next = has ? it.selectedArmIds.filter((x) => x !== armId) : [...it.selectedArmIds, armId];
    if (next.length < 2) { setWarning('Choose at least two arms to shuffle between.'); return; }
    setWarning('');
    onShuffle(it.classId, next, false);
  };

  return (
    <div className="border rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="font-medium text-sm">{it.className} <span className="text-gray-500 font-normal">· {it.incoming} student{it.incoming === 1 ? '' : 's'} joining</span></p>
        <div className="flex gap-2">
          <button
            disabled={busy}
            onClick={() => { setWarning(''); onKeep(it.classId); }}
            className={`px-3 py-1 text-xs rounded-md border disabled:opacity-50 ${!it.enabled ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            Keep each student&apos;s arm
          </button>
          <button
            disabled={busy}
            onClick={() => { setWarning(''); if (!it.enabled) onShuffle(it.classId, allArmIds, false); }}
            className={`px-3 py-1 text-xs rounded-md border disabled:opacity-50 ${it.enabled ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            Shuffle between arms
          </button>
        </div>
      </div>

      {!it.enabled && it.unplaced > 0 && (
        <p className="text-xs text-red-700 bg-red-50 rounded-md px-3 py-2 mb-3">
          {it.unplaced} student{it.unplaced === 1 ? ' has' : 's have'} an arm that {it.className} does not have. Shuffle to place them.
        </p>
      )}

      {it.enabled && (
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-2">Tick the arms to shuffle between (at least two). Arms you leave out keep their students.</p>
          <div className="flex flex-wrap items-center gap-3">
            {it.arms.map((a) => (
              <label key={a.id} className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={it.selectedArmIds.includes(a.id)}
                  onChange={() => toggle(a.id)}
                  aria-label={`Arm ${a.name} in ${it.className}`}
                />
                Arm {a.name}
              </label>
            ))}
            <Button variant="outline" disabled={busy} onClick={() => onShuffle(it.classId, it.selectedArmIds, true)}>Shuffle again</Button>
          </div>
          {warning && <p className="text-xs text-amber-700 mt-2">{warning}</p>}
        </div>
      )}

      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-3 py-1.5 font-medium">Arm</th>
              <th className="px-3 py-1.5 font-medium">If each keeps their arm</th>
              <th className="px-3 py-1.5 font-medium">{it.enabled ? 'After the shuffle' : 'Plan'}</th>
              <th className="px-3 py-1.5 font-medium">Students</th>
            </tr>
          </thead>
          <tbody>
            {it.arms.map((a) => (
              <tr key={a.id} className="border-t align-top">
                <td className="px-3 py-1.5">Arm {a.name}</td>
                <td className="px-3 py-1.5">{a.keep}</td>
                <td className="px-3 py-1.5 font-medium">{a.planned}</td>
                <td className="px-3 py-1.5">
                  {a.students.length === 0 ? <span className="text-gray-400">nobody</span> : (
                    <details>
                      <summary className="cursor-pointer text-blue-700 text-xs">Show {a.students.length} name{a.students.length === 1 ? '' : 's'}</summary>
                      <p className="text-xs text-gray-600 mt-1">{a.students.join(', ')}</p>
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ArmShuffle({ items, busy, error, onShuffle, onKeep }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="bg-white border rounded-lg p-5">
      <h2 className="font-semibold mb-1">Arms</h2>
      <p className="text-xs text-gray-500 mb-4">
        By default every student keeps their own arm. To mix the arms of a class, choose Shuffle and tick the arms to mix.
        The students are spread evenly. Choose <strong>Shuffle again</strong> for a new mix. What you see here is exactly what will happen.
      </p>
      {error && <p className="text-sm text-red-700 bg-red-50 rounded-md px-3 py-2 mb-3">{error}</p>}
      <div className="space-y-4">
        {items.map((it) => <ClassCard key={it.classId} it={it} busy={busy} onShuffle={onShuffle} onKeep={onKeep} />)}
      </div>
    </div>
  );
}