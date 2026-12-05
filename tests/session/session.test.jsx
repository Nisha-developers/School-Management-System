import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/api/promotion.api', () => ({
  getSessionStatus: vi.fn(), startNewSession: vi.fn(), getDecisions: vi.fn(), saveDecisions: vi.fn(),
  getClassSettings: vi.fn(), saveClassOrder: vi.fn(), markThirdTermNotApplicable: vi.fn(), removeThirdTermExemption: vi.fn(),
  getIdChanges: vi.fn(), getGraduates: vi.fn(), deleteGraduates: vi.fn(), downloadGraduatesCsv: vi.fn(), getNextStudentId: vi.fn(),
}));
vi.mock('../../src/components/Print/usePrint', () => ({ usePrint: () => ({ print: vi.fn() }) }));

import * as api from '../../src/api/promotion.api';
import StartSession from '../../src/pages/Dashboard/Session/StartSession';
import Decisions from '../../src/pages/Dashboard/Session/Decisions';
import Classes from '../../src/pages/Dashboard/Session/Classes';
import Graduates from '../../src/pages/Dashboard/Session/Graduates';
import NewIds from '../../src/pages/Dashboard/Session/NewIds';
import Session from '../../src/pages/Dashboard/Session/Session';
import Table from '../../src/components/common/Table';

const ok = (data) => Promise.resolve({ data });
const classRow = (o) => ({ id: 'c1', name: 'SS1', order: 1, students: 3, nextClass: 'SS2', graduating: false, thirdTermNotApplicable: false, mode: null, releaseOk: true, requiredTerm: 'Third Term', promote: 2, repeat: 1, graduate: 0, pending: 0, ...o });
const status = (o = {}) => ({
  currentSession: '2026/2027', currentTerm: 'Third Term', nextSession: '2027/2028', canStart: true, blockers: [], passAverage: 50,
  window: { open: true, from: '2027-07-01', to: '2027-10-31', today: '2027-08-15' },
  totals: { promote: 2, repeat: 1, graduate: 2, pending: 0 },
  classes: [classRow({}), classRow({ id: 'c2', name: 'SS3', order: 2, nextClass: null, graduating: true, graduate: 2, promote: 0, repeat: 0 })], ...o,
});

beforeEach(() => vi.clearAllMocks());

describe('Shared table loading', () => {
  it('keeps the empty state hidden until the initial records load', () => {
    const columns = [{ key: 'name', label: 'Name' }];
    const { rerender } = render(<Table columns={columns} rows={[]} isLoading />);

    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.queryByText('No records yet.')).toBeNull();

    rerender(<Table columns={columns} rows={[]} isLoading={false} />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByText('No records yet.')).toBeTruthy();
  });
});

describe('Start New Session', () => {
  it('shows every item ticked and the totals when ready', async () => {
    api.getSessionStatus.mockReturnValue(ok(status()));
    render(<StartSession goTo={() => {}} />);
    expect(await screen.findByText('2027/2028')).toBeTruthy();
    expect(screen.getByText(/will be promoted/).textContent).toMatch(/2.*promoted.*1.*repeat.*2.*graduate.*0.*decision/s);
    expect(screen.getByRole('button', { name: 'Start New Session' }).disabled).toBe(false);
    expect(screen.getByText('Graduates')).toBeTruthy();
  });

  it('locks the button and explains each blocker, with a way to fix it', async () => {
    const goTo = vi.fn();
    api.getSessionStatus.mockReturnValue(ok(status({
      canStart: false,
      blockers: [
        { code: 'OUTSIDE_WINDOW', message: 'A new session can only be started between 2027-07-01 and 2027-10-31. Today is 2027-03-01.' },
        { code: 'PENDING_DECISIONS', message: '2 student(s) still need a Promote or Repeat decision.' },
        { code: 'MISSING_ARM', message: 'Some students would move to a class that does not have their arm.', details: [{ class: 'SS1', arm: 'B', students: 3 }] },
      ],
    })));
    render(<StartSession goTo={goTo} />);
    expect(await screen.findByText(/Today is 2027-03-01/)).toBeTruthy();
    expect(screen.getByText(/SS1 has no arm B \(3 students\)/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start New Session' }).disabled).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Go there' }));
    expect(goTo).toHaveBeenCalledWith('decisions');
  });

  it('needs the word PROMOTE, then starts and shows the result', async () => {
    api.getSessionStatus.mockReturnValue(ok(status()));
    api.startNewSession.mockReturnValue(ok({ toSession: '2027/2028', promoted: 2, repeated: 1, graduated: 2 }));
    render(<StartSession goTo={() => {}} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Start New Session' }));
    const now = screen.getByRole('button', { name: 'Start now' });
    expect(now.disabled).toBe(true);
    await userEvent.type(screen.getByPlaceholderText(/PROMOTE/), 'promote');   // wrong case
    expect(now.disabled).toBe(true);
    await userEvent.clear(screen.getByPlaceholderText(/PROMOTE/));
    await userEvent.type(screen.getByPlaceholderText(/PROMOTE/), 'PROMOTE');
    expect(now.disabled).toBe(false);
    await userEvent.click(now);
    await waitFor(() => expect(api.startNewSession).toHaveBeenCalledWith('PROMOTE', undefined));
    expect(await screen.findByText(/Session 2027\/2028 has started/)).toBeTruthy();
  });

  it('shows the server message when starting is refused', async () => {
    api.getSessionStatus.mockReturnValue(ok(status()));
    api.startNewSession.mockRejectedValue({ response: { data: { message: 'A new session cannot be started yet: boom' } } });
    render(<StartSession goTo={() => {}} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Start New Session' }));
    await userEvent.type(screen.getByPlaceholderText(/PROMOTE/), 'PROMOTE');
    await userEvent.click(screen.getByRole('button', { name: 'Start now' }));
    expect(await screen.findByText(/cannot be started yet: boom/)).toBeTruthy();
  });
});

describe('Decisions', () => {
  const students = () => [
    { id: 'u1', studentId: 'B/1', name: 'Bola Eze', class: 'JSS3', arm: 'A', average: 30, decision: null },
    { id: 'u2', studentId: 'B/2', name: 'Dayo Bello', class: 'SS1', arm: 'A', average: 0, decision: 'repeat' },
  ];
  it('saves a choice, and clicking it again clears it', async () => {
    api.getDecisions.mockReturnValue(ok({ session: '2026/2027', students: students() }));
    api.saveDecisions.mockReturnValue(ok({ students: students() }));
    render(<Decisions />);
    const row = (await screen.findByText('Bola Eze')).closest('tr');
    await userEvent.click(within(row).getByRole('button', { name: 'Promote' }));
    expect(api.saveDecisions).toHaveBeenCalledWith([{ studentId: 'u1', decision: 'promote' }]);
    const row2 = screen.getByText('Dayo Bello').closest('tr');
    await userEvent.click(within(row2).getByRole('button', { name: 'Repeat' }));   // already chosen -> clear
    expect(api.saveDecisions).toHaveBeenLastCalledWith([{ studentId: 'u2', decision: 'clear' }]);
  });
  it('"Promote all undecided" only sends the students without a choice', async () => {
    api.getDecisions.mockReturnValue(ok({ session: '2026/2027', students: students() }));
    api.saveDecisions.mockReturnValue(ok({ students: students() }));
    render(<Decisions />);
    await userEvent.click(await screen.findByRole('button', { name: 'Promote all undecided' }));
    expect(api.saveDecisions).toHaveBeenCalledWith([{ studentId: 'u1', decision: 'promote' }]);
  });
  it('says so when nobody needs a decision', async () => {
    api.getDecisions.mockReturnValue(ok({ session: '2026/2027', students: [] }));
    render(<Decisions />);
    expect(await screen.findByText(/Nobody needs a decision/)).toBeTruthy();
  });
});

describe('Classes', () => {
  const items = () => [classRow({ id: 'a', name: 'JSS3', order: 1 }), classRow({ id: 'b', name: 'SS1', order: 2 }), classRow({ id: 'c', name: 'SS3', order: 3 })];
  it('moves a class, saves the whole order, and labels lowest / highest', async () => {
    api.getClassSettings.mockReturnValue(ok({ session: '2026/2027', classes: items() }));
    api.saveClassOrder.mockReturnValue(ok({}));
    render(<Classes />);
    expect(await screen.findByText(/Lowest class/)).toBeTruthy();
    expect(screen.getByText(/Highest class \(graduates\)/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save order' }).disabled).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Move SS3 up' }));
    expect(screen.getByRole('button', { name: 'Save order' }).disabled).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Save order' }));
    expect(api.saveClassOrder).toHaveBeenCalledWith(['a', 'c', 'b']);
  });
  it('marks a class "no Third Term" and can undo it', async () => {
    api.getClassSettings.mockReturnValue(ok({ session: '2026/2027', classes: items() }));
    api.markThirdTermNotApplicable.mockReturnValue(ok({}));
    api.removeThirdTermExemption.mockReturnValue(ok({}));
    render(<Classes />);
    const sel = await screen.findByLabelText('Third Term for SS3');
    await userEvent.selectOptions(sel, 'manual');
    expect(api.markThirdTermNotApplicable).toHaveBeenCalledWith('c', 'manual');
    await userEvent.selectOptions(sel, '');
    expect(api.removeThirdTermExemption).toHaveBeenCalledWith('c');
  });
});

describe('Graduates', () => {
  const grads = () => [
    { id: 'g1', studentId: 'X/1', name: 'Eze Nwa', class: 'SS3', arm: 'A' },
    { id: 'g2', studentId: 'X/2', name: 'Femi Ojo', class: 'SS3', arm: 'A' },
  ];
  it('deletes everyone only after typing DELETE', async () => {
    api.getGraduates.mockReturnValue(ok({ graduates: grads() }));
    api.deleteGraduates.mockReturnValue(ok({ deleted: 2 }));
    render(<Graduates />);
    await userEvent.click(await screen.findByRole('button', { name: 'Delete all graduates' }));
    const go = screen.getByRole('button', { name: 'Delete permanently' });
    expect(go.disabled).toBe(true);
    await userEvent.type(screen.getByPlaceholderText(/DELETE/), 'DELETE');
    await userEvent.click(go);
    await waitFor(() => expect(api.deleteGraduates).toHaveBeenCalledWith('DELETE', []));
    expect(await screen.findByText(/2 graduates deleted/)).toBeTruthy();
  });
  it('deletes only the ticked graduates', async () => {
    api.getGraduates.mockReturnValue(ok({ graduates: grads() }));
    api.deleteGraduates.mockReturnValue(ok({ deleted: 1 }));
    render(<Graduates />);
    const row = (await screen.findByText('Femi Ojo')).closest('tr');
    await userEvent.click(within(row).getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Delete 1 selected' }));
    await userEvent.type(screen.getByPlaceholderText(/DELETE/), 'DELETE');
    await userEvent.click(screen.getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(api.deleteGraduates).toHaveBeenCalledWith('DELETE', ['g2']));
  });
  it('downloads the CSV', async () => {
    api.getGraduates.mockReturnValue(ok({ graduates: grads() }));
    api.downloadGraduatesCsv.mockResolvedValue();
    render(<Graduates />);
    await userEvent.click(await screen.findByRole('button', { name: /Download all results/ }));
    expect(api.downloadGraduatesCsv).toHaveBeenCalled();
  });
});

describe('New IDs', () => {
  it('lists old and new IDs and filters by class', async () => {
    api.getIdChanges.mockReturnValue(ok({
      batch: { fromSession: '2026/2027', toSession: '2027/2028' },
      students: [
        { name: 'Ada Obi', oldId: 'BET/JSS3/A/001', newId: 'BET/SS1/A/2027-28/003', fromClass: 'JSS3', toClass: 'SS1', outcome: 'promoted' },
        { name: 'Chi Ade', oldId: 'BET/SS1/A/001', newId: 'BET/SS2/A/2027-28/001', fromClass: 'SS1', toClass: 'SS2', outcome: 'promoted' },
        { name: 'Eze Nwa', oldId: 'BET/SS3/A/001', newId: null, fromClass: 'SS3', toClass: null, outcome: 'graduated' },
      ],
    }));
    render(<NewIds />);
    expect(await screen.findByText('BET/SS1/A/2027-28/003')).toBeTruthy();
    expect(screen.getByText('(graduated: same ID)')).toBeTruthy();
    await userEvent.selectOptions(screen.getByRole('combobox'), 'SS2');
    expect(screen.queryByText('Ada Obi')).toBeNull();
    expect(screen.getByText('Chi Ade')).toBeTruthy();
  });
  it('explains when no session has been started', async () => {
    api.getIdChanges.mockReturnValue(ok({ batch: null, students: [] }));
    render(<NewIds />);
    expect(await screen.findByText(/No new session has been started yet/)).toBeTruthy();
  });
});

describe('Session page', () => {
  it('switches between the five tabs', async () => {
    api.getSessionStatus.mockReturnValue(ok(status()));
    api.getGraduates.mockReturnValue(ok({ graduates: [] }));
    render(<Session />);
    expect(await screen.findByText('Checklist')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Graduates' }));
    expect(await screen.findByText(/No graduates waiting/)).toBeTruthy();
  });
});