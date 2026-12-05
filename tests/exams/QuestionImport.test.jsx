import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/api/exam.api', () => ({
  importQuestions: vi.fn(),
  confirmImportedQuestions: vi.fn(),
  addQuestion: vi.fn(),
  listQuestions: vi.fn(),
  deleteQuestion: vi.fn(),
  getExamAdmin: vi.fn(),
  uploadQuestionImage: vi.fn(),
  createPassage: vi.fn(),
  updatePassage: vi.fn(),
  deletePassage: vi.fn(),
}));

vi.mock('../../src/components/common/TheoryQuestionEditor', () => ({
  default: ({ value, onChange, disabled, placeholder }) => (
    <textarea
      aria-label={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    />
  ),
}));

import * as examApi from '../../src/api/exam.api';
import QuestionImport from '../../src/pages/Dashboard/Exams/QuestionImport';

const exam = { id: 'theory-123', title: 'English', subject: 'English', class: 'SS1' };

const deferred = () => {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
};

describe('QuestionImport', () => {
  let refreshAfterAdd;

  beforeEach(() => {
    vi.clearAllMocks();
    refreshAfterAdd = deferred();
    examApi.listQuestions
      .mockResolvedValueOnce({ data: { questions: [] } })
      .mockImplementationOnce(() => refreshAfterAdd.promise);
    examApi.getExamAdmin.mockResolvedValue({ data: { exam } });
    examApi.addQuestion.mockResolvedValue({ data: {} });
  });

  it('keeps the form visible while refreshing after adding a question', async () => {
    render(
      <MemoryRouter>
        <QuestionImport exam={exam} />
      </MemoryRouter>
    );

    await screen.findByText('No questions yet.');
    await userEvent.type(screen.getByRole('textbox', { name: 'Question text…' }), 'What is English?');
    await userEvent.click(screen.getByRole('button', { name: 'Submit Question' }));

    await waitFor(() => expect(examApi.listQuestions).toHaveBeenCalledTimes(2));
    expect(screen.getByText('Question added.')).toBeTruthy();
    expect(screen.queryByText('Loading exam questions…')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Question text…' })).toBeTruthy();

    await act(async () => {
      refreshAfterAdd.resolve({ data: { questions: [{ id: 'q1', text: 'What is English?' }] } });
    });
    await screen.findByText('Saved Questions (1)');
  });
});
