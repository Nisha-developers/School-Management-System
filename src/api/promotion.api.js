import api from './axios';

// Everything for "Start New Session" (Super Admin only on the server).
export const getSessionStatus = () => api.get('/promotion/status');
export const startNewSession = (confirm, planHash) => api.post('/promotion/start', { confirm, planHash });

export const getDecisions = () => api.get('/promotion/decisions');
export const saveDecisions = (decisions) => api.put('/promotion/decisions', { decisions });
// Spread the students joining a class evenly over the chosen arms (two or more). Returns the refreshed plan.
export const saveShuffle = (classUid, armIds, reshuffle = false) => api.put('/promotion/shuffle', { classUid, armIds, reshuffle });
export const removeShuffle = (classUid) => api.delete(`/promotion/shuffle/${classUid}`);
export const getClassSettings = () => api.get('/promotion/classes');
export const saveClassOrder = (classUids) => api.put('/promotion/class-order', { classUids });
export const markThirdTermNotApplicable = (classUid, mode) => api.put('/promotion/exemptions', { classUid, mode });
export const removeThirdTermExemption = (classUid) => api.delete(`/promotion/exemptions/${classUid}`);

export const getIdChanges = () => api.get('/promotion/id-changes');

export const getGraduates = () => api.get('/promotion/graduates');
export const deleteGraduates = (confirm, studentIds) =>
  api.delete('/promotion/graduates', { data: { confirm, ...(studentIds && studentIds.length ? { studentIds } : {}) } });

// The CSV needs the login token, so it is fetched through the API client and then saved as a file.
export async function downloadGraduatesCsv() {
  const res = await api.get('/promotion/graduates/export', { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'graduates-results.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// The next free Student ID for a class + arm (built on the server so it never clashes).
export const getNextStudentId = (classArmId) => api.get('/students/next-id', { params: { classArmId } });