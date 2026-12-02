import { useState } from 'react';
import StartSession from './StartSession';
import Decisions from './Decisions';
import Classes from './Classes';
import Graduates from './Graduates';
import NewIds from './NewIds';

const TABS = [
  { key: 'start', label: 'Start New Session', Component: StartSession },
  { key: 'decisions', label: 'Decisions', Component: Decisions },
  { key: 'classes', label: 'Classes', Component: Classes },
  { key: 'graduates', label: 'Graduates', Component: Graduates },
  { key: 'ids', label: 'New IDs', Component: NewIds },
];

// Super Admin only. One page, five tabs: the checklist and the switch, the Promote/Repeat decisions,
// class order and "third term not applicable", graduates, and the list of changed Student IDs.
export default function Session() {
  const [tab, setTab] = useState('start');
  const Active = TABS.find((t) => t.key === tab).Component;

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold mb-1">Session &amp; Promotion</h1>
      <p className="text-sm text-gray-500 mb-5">
        Move the school to the next session, promote students and graduate the final class.
      </p>

      <div className="flex gap-1 overflow-x-auto border-b mb-6">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
              tab === t.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Active goTo={setTab} />
    </div>
  );
}