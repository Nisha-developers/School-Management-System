import { useCallback, useEffect, useState } from 'react';
import { getSessionStatus, startNewSession, saveShuffle, removeShuffle } from '../../../api/promotion.api';
import { apiError } from '../../../api/axios';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import { Spinner } from '../../../components/common/Spinner';
import ArmShuffle from './ArmShuffle';
import { CheckCircle2, XCircle } from 'lucide-react';

// The conditions the server checks, in the order they are shown. A condition passes when none of its codes is a blocker.
const CHECKS = [
  { label: 'The school is in the Third Term', codes: ['NOT_THIRD_TERM', 'BAD_SESSION_NAME'], tab: null },
  { label: 'Today is inside the allowed dates', codes: ['OUTSIDE_WINDOW'], tab: null },
  { label: 'Results are released for every class', codes: ['RESULTS_NOT_RELEASED'], tab: null },
  { label: 'Every student who did not pass has a decision', codes: ['PENDING_DECISIONS'], tab: 'decisions' },
  { label: 'Every class has its place in the order', codes: ['CLASS_ORDER_MISSING'], tab: 'classes' },
  { label: 'Every student has a class to move to', codes:['MISSING_ARM', 'SHUFFLE_INVALID'], tab: null },
  { label: 'Earlier graduates have been deleted', codes: ['GRADUATES_NOT_DELETED'], tab: 'graduates' },
  { label: 'No exam is in progress', codes: ['EXAMS_IN_PROGRESS'], tab: null },
  { label: 'Every active student has a class record', codes: ['NO_CLASS_RECORD', 'ALREADY_PROMOTED', 'NEXT_SESSION_EXISTS'], tab: null },
];

function detailText(b) {
  const d = b.details;
  if (!d) return '';
  if (b.code === 'MISSING_ARM') return d.map((x) => `${x.class} has no arm ${x.arm} (${x.students} student${x.students === 1 ? '' : 's'})`).join('; ');
  if (b.code === 'CLASS_ORDER_MISSING') return d.join(', ');
  return '';
}

export default function StartSession({ goTo }) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [modalError, setModalError] = useState('');
    const [shuffleBusy, setShuffleBusy] = useState(false);
  const [shuffleError, setShuffleError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await getSessionStatus();
      setStatus(data);
    } catch (err) {
      setError(apiError(err, 'Could not load the session checklist.'));
    }
  }, []);

  useEffect(() => { load(); }, [load]);
    // every change to the arms returns the whole refreshed plan, so the screen always shows what will really happen
  const changeShuffle = async (action) => {
    setShuffleBusy(true);
    setShuffleError('');
    try {
      const { data } = await action();
      setStatus(data);
    } catch (err) {
      setShuffleError(apiError(err, 'Could not change the arms.'));
    } finally {
      setShuffleBusy(false);
    }
  };

  const start = async () => {
    setBusy(true);
    setModalError('');
    try {
      const { data } = await startNewSession(word, status.planHash);
      setResult(data);
      setOpen(false);
      setWord('');
      await load();
    } catch (err) {
      setModalError(apiError(err, 'The new session could not be started.'));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</p>;
  if (!status) return <div className="flex items-center gap-2 text-sm text-gray-500" role="status"><Spinner size="sm" />Loading session checklist…</div>;

  const blockerFor = (codes) => status.blockers.filter((b) => codes.includes(b.code));

  return (
    <div className="space-y-6">
      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-800">
          <p className="font-semibold mb-1">Session {result.toSession} has started.</p>
          <p>
            {result.promoted} promoted, {result.repeated} repeating, {result.graduated} graduated.
            Students now have new Student IDs, so print the list from the <button className="underline" onClick={() => goTo('ids')}>New IDs</button> tab
            and hand it out.
          </p>
        </div>
      )}

      <div className="bg-white border rounded-lg p-5">
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div><p className="text-xs text-gray-500">Current session</p><p className="font-semibold">{status.currentSession}</p></div>
          <div><p className="text-xs text-gray-500">Current term</p><p className="font-semibold">{status.currentTerm}</p></div>
          <div>
            <p className="text-xs text-gray-500">Next session</p>
            <p className="font-semibold">{status.nextSession || 'Not available'}</p>
          </div>
        </div>
        {status.window && (
          <p className="text-xs text-gray-500 mt-3">
            A new session can be started from {status.window.from} to {status.window.to} (school time). Today is {status.window.today}.
          </p>
        )}
      </div>

      <div className="bg-white border rounded-lg p-5">
        <h2 className="font-semibold mb-3">Checklist</h2>
        <ul className="space-y-3">
          {CHECKS.map((c) => {
            const found = blockerFor(c.codes);
            const passed = found.length === 0;
            return (
              <li key={c.label} className="flex gap-3 text-sm">
                {passed
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  : <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                <div>
                  <p className={passed ? 'text-gray-700' : 'font-medium text-gray-900'}>{c.label}</p>
                  {found.map((b) => (
                    <p key={b.code + b.message} className="text-xs text-red-700 mt-0.5">
                      {b.message}{detailText(b) ? ` ${detailText(b)}` : ''}
                    </p>
                  ))}
                  {!passed && c.tab && (
                    <button className="text-xs text-blue-600 underline mt-1" onClick={() => goTo(c.tab)}>Go there</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <ArmShuffle
        items={status.shuffle}
        busy={shuffleBusy}
        error={shuffleError}
        onShuffle={(classUid, armIds, again) => changeShuffle(() => saveShuffle(classUid, armIds, again))}
        onKeep={(classUid) => changeShuffle(() => removeShuffle(classUid))}
      />
      <div className="bg-white border rounded-lg p-5">
        <h2 className="font-semibold mb-1">What will happen</h2>
        <p className="text-xs text-gray-500 mb-3">
          Students with an average of {status.passAverage}% or more move up automatically. The others wait for a decision.
        </p>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                {['Class', 'Students', 'Moves to', 'Promote', 'Repeat', 'Pending'].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {status.classes.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-4 py-2">
                    {c.name}
                    {c.thirdTermNotApplicable && <span className="ml-2 text-xs text-amber-700 bg-amber-50 rounded px-1.5 py-0.5">No Third Term</span>}
                  </td>
                  <td className="px-4 py-2">{c.students}</td>
                  <td className="px-4 py-2">{c.graduating ? <span className="text-purple-700">Graduates</span> : (c.nextClass || '-')}</td>
                  <td className="px-4 py-2">{c.graduating ? c.graduate : c.promote}</td>
                  <td className="px-4 py-2">{c.repeat}</td>
                  <td className="px-4 py-2">{c.pending ? <span className="text-red-600 font-medium">{c.pending}</span> : 0}</td>
                </tr>
              ))}
              {status.classes.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No classes yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-sm mt-3">
          <strong>{status.totals.promote}</strong> will be promoted, <strong>{status.totals.repeat}</strong> will repeat,
          {' '}<strong>{status.totals.graduate}</strong> will graduate, and <strong>{status.totals.pending}</strong> still need a decision.
        </p>
      </div>

      <div>
        <Button variant="danger" disabled={!status.canStart} onClick={() => { setModalError(''); setOpen(true); }}>
          Start New Session
        </Button>
        {!status.canStart && <p className="text-xs text-gray-500 mt-2">Fix the items above first. The button unlocks when every item has a tick.</p>}
      </div>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title={`Start session ${status.nextSession}`}>
        <p className="text-sm text-gray-700 mb-3">
          <strong>This cannot be undone.</strong> Students will move to their new classes and get new Student IDs.
          Students in the highest class will graduate.
        </p>
        {modalError && <p className="text-sm text-red-700 bg-red-50 rounded-md px-3 py-2 mb-3">{modalError}</p>}
        <input
          className="w-full border rounded-md px-3 py-2 text-sm mb-4"
          placeholder='Type "PROMOTE" to confirm'
          value={word}
          onChange={(e) => setWord(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="danger" disabled={busy || word !== 'PROMOTE'} onClick={start}>{busy ? <span className="inline-flex items-center gap-2"><Spinner size="sm" />Working…</span> : 'Start now'}</Button>
        </div>
      </Modal>
    </div>
  );
}