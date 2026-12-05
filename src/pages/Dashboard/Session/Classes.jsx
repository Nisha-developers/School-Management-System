import { useCallback, useEffect, useState } from 'react';
import {
  getClassSettings, saveClassOrder, markThirdTermNotApplicable, removeThirdTermExemption,
} from '../../../api/promotion.api';
import { apiError } from '../../../api/axios';
import Button from '../../../components/common/Button';
import { Spinner } from '../../../components/common/Spinner';
import { ArrowUp, ArrowDown } from 'lucide-react';

const MODES = [
  { value: '', label: 'Does the Third Term (normal)' },
  { value: 'manual', label: 'No Third Term: I decide for each student' },
  { value: 'use_last_term', label: 'No Third Term: use the earlier terms\' average' },
];

// Class order (lowest first) and "Third Term not applicable".
export default function Classes() {
  const [items, setItems] = useState(null);
  const [session, setSession] = useState('');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const { data } = await getClassSettings();
      setItems(data.classes);
      setSession(data.session);
      setDirty(false);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not load the classes.') });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const move = (index, delta) => {
    const next = [...items];
    const to = index + delta;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    setItems(next);
    setDirty(true);
  };

  const saveOrder = async () => {
    setBusy(true);
    setNotice({ type: '', text: '' });
    try {
      await saveClassOrder(items.map((c) => c.id));
      setNotice({ type: 'success', text: 'Class order saved.' });
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not save the order.') });
    } finally {
      setBusy(false);
    }
  };

  const setMode = async (c, value) => {
    setNotice({ type: '', text: '' });
    try {
      if (value) await markThirdTermNotApplicable(c.id, value);
      else await removeThirdTermExemption(c.id);
      setItems((list) => list.map((x) => (x.id === c.id
        ? { ...x, thirdTermNotApplicable: !!value, mode: value || null } : x)));
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not change this class.') });
    }
  };

  if (!items) return notice.text
    ? <p className="text-sm text-red-700 bg-red-50 rounded-md px-3 py-2">{notice.text}</p>
    : <div className="flex items-center gap-2 text-sm text-gray-500" role="status"><Spinner size="sm" />Loading classes…</div>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        List the classes from the <strong>lowest</strong> at the top to the <strong>highest</strong> at the bottom.
        The system uses this order to know where each student goes next. Students in the last class graduate.
      </p>
      {notice.text && (
        <p className={`text-sm rounded-md px-3 py-2 ${notice.type === 'error' ? 'text-red-700 bg-red-50' : 'text-emerald-700 bg-emerald-50'}`}>{notice.text}</p>
      )}

      <div className="border rounded-lg divide-y bg-white">
        {items.map((c, i) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <span className="w-6 text-sm text-gray-400">{i + 1}</span>
            <div className="min-w-[8rem]">
              <p className="font-medium text-sm">{c.name}</p>
              <p className="text-xs text-gray-500">
                {i === 0 ? 'Lowest class' : i === items.length - 1 ? 'Highest class (graduates)' : `${c.students} student${c.students === 1 ? '' : 's'}`}
                {(i === 0 || i === items.length - 1) ? ` · ${c.students} student${c.students === 1 ? '' : 's'}` : ''}
              </p>
            </div>
            <div className="flex gap-1">
              <button disabled={i === 0} onClick={() => move(i, -1)} className="p-1.5 border rounded-md disabled:opacity-30 hover:bg-gray-50" aria-label={`Move ${c.name} up`}>
                <ArrowUp className="w-4 h-4" />
              </button>
              <button disabled={i === items.length - 1} onClick={() => move(i, 1)} className="p-1.5 border rounded-md disabled:opacity-30 hover:bg-gray-50" aria-label={`Move ${c.name} down`}>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
            <select
              className="ml-auto border rounded-md px-2 py-1.5 text-sm bg-white"
              value={c.mode || ''}
              onChange={(e) => setMode(c, e.target.value)}
              aria-label={`Third Term for ${c.name}`}
            >
              {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
        ))}
        {items.length === 0 && <p className="px-4 py-6 text-center text-sm text-gray-400">No classes yet.</p>}
      </div>

      <div className="flex items-center gap-3">
        <Button disabled={!dirty || busy} onClick={saveOrder}>{busy ? <span className="inline-flex items-center gap-2"><Spinner size="sm" />Saving…</span> : 'Save order'}</Button>
        {dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
      </div>
      <p className="text-xs text-gray-500">
        The Third Term setting applies to {session || 'the current session'} only and takes effect straight away.
        For a class with no Third Term, its last term's results are the ones that must be released.
      </p>
    </div>
  );
}