import { useCallback, useEffect, useState } from 'react';
import { getGraduates, deleteGraduates, downloadGraduatesCsv } from '../../../api/promotion.api';
import { apiError } from '../../../api/axios';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import { Spinner } from '../../../components/common/Spinner';

// Students from the highest class. They can still log in to see their results until they are deleted here.
export default function Graduates() {
  const [list, setList] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [picked, setPicked] = useState([]);
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await getGraduates();
      setList(data.graduates);
      setPicked([]);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not load the graduates.') });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const allPicked = list && list.length > 0 && picked.length === list.length;

  const download = async () => {
    setNotice({ type: '', text: '' });
    try { await downloadGraduatesCsv(); } catch (err) { setNotice({ type: 'error', text: apiError(err, 'Could not download the file.') }); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const { data } = await deleteGraduates(word, picked);
      setNotice({ type: 'success', text: `${data.deleted} graduate${data.deleted === 1 ? '' : 's'} deleted.` });
      setOpen(false);
      setWord('');
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not delete.') });
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading && !list) return <div className="flex items-center gap-2 text-sm text-gray-500" role="status"><Spinner size="sm" />Loading graduates…</div>;

  const count = picked.length || (list ? list.length : 0);

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Graduates can still sign in to view their results. Download their results for the school's records, then delete them.
        <strong> All graduates must be deleted before the next session can start.</strong>
      </p>
      {notice.text && (
        <p className={`text-sm rounded-md px-3 py-2 ${notice.type === 'error' ? 'text-red-700 bg-red-50' : 'text-emerald-700 bg-emerald-50'}`}>{notice.text}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!list || !list.length} onClick={download}>Download all results (CSV)</Button>
        <Button variant="danger" disabled={!list || !list.length} onClick={() => { setWord(''); setOpen(true); }}>
          {picked.length ? `Delete ${picked.length} selected` : 'Delete all graduates'}
        </Button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-4 py-2 w-8">
                <input type="checkbox" checked={!!allPicked} onChange={() => setPicked(allPicked ? [] : list.map((g) => g.id))} aria-label="Select all" />
              </th>
              {['Student', 'Student ID', 'Class', 'Arm'].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {(list || []).map((g) => (
              <tr key={g.id} className="border-t">
                <td className="px-4 py-2"><input type="checkbox" checked={picked.includes(g.id)} onChange={() => toggle(g.id)} /></td>
                <td className="px-4 py-2">{g.name}</td>
                <td className="px-4 py-2">{g.studentId}</td>
                <td className="px-4 py-2">{g.class}</td>
                <td className="px-4 py-2">{g.arm}</td>
              </tr>
            ))}
            {list && list.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No graduates waiting.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Delete graduates">
        <p className="text-sm text-gray-700 mb-3">
          <strong>This permanently deletes {count} graduate{count === 1 ? '' : 's'}</strong> and all their results, exam attempts and reviews.
          It cannot be undone. Have you downloaded the results?
        </p>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm mb-4"
          placeholder='Type "DELETE" to confirm'
          value={word}
          onChange={(e) => setWord(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="danger" disabled={busy || word !== 'DELETE'} onClick={remove}>{busy ? <span className="inline-flex items-center gap-2"><Spinner size="sm" />Deleting…</span> : 'Delete permanently'}</Button>
        </div>
      </Modal>
    </div>
  );
}