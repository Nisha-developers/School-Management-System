import { create } from 'zustand';

const isKioskActive = () =>
  typeof window !== 'undefined' && window.sessionStorage.getItem('examKioskActive') === 'true';

const persistKioskState = (active) => {
  if (typeof window === 'undefined') return;
  if (active) window.sessionStorage.setItem('examKioskActive', 'true');
  else window.sessionStorage.removeItem('examKioskActive');
};

export const useExamModeStore = create((set) => ({
  mode: null,
  loaded: false,
  examKioskActive: isKioskActive(),

  // Temporary tokens for the current exam flow.
  examAccessToken: null,
  candidateAccessToken: null,
  examStudentId: '',
  examStudentName: '',

  setMode: (mode) => set({ mode, loaded: true }),
  setExamKioskActive: (active) => {
    persistKioskState(active);
    set({ examKioskActive: active });
  },
  setExamStudent: (student) => {
    persistKioskState(true);
    set({
      examStudentId: student.studentId,
      examStudentName: student.name,
      examKioskActive: true,
    });
  },

  // Called after the operator successfully opens an exam.
  setExamSession: (examAccessToken, mode) =>
    set({
      examAccessToken,
      candidateAccessToken: null,
      mode,
      loaded: true,
    }),

  // Called after the backend successfully starts a student's attempt.
  setCandidateAccessToken: (candidateAccessToken) =>
    set({ candidateAccessToken }),

  clearCandidateAccessToken: () =>
    set({ candidateAccessToken: null }),

  clear: () => {
    persistKioskState(false);
    set({
      mode: null,
      loaded: false,
      examAccessToken: null,
      candidateAccessToken: null,
      examStudentId: '',
      examStudentName: '',
      examKioskActive: false,
    });
  },
}));