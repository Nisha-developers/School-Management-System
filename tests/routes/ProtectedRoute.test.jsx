import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../../src/routes/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useExamModeStore } from '../../src/store/useExamModeStore';

const renderDashboardRoute = () => render(
  <MemoryRouter initialEntries={['/dashboard']}>
    <Routes>
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
            <p>Admin dashboard</p>
          </ProtectedRoute>
        }
      />
      <Route path="/error" element={<p>Access denied</p>} />
    </Routes>
  </MemoryRouter>
);

describe('dashboard route access', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession('admin-token', { role: 'admin' });
    useExamModeStore.getState().clear();
  });

  afterEach(() => {
    cleanup();
    useAuthStore.getState().clearSession();
    useExamModeStore.getState().clear();
  });

  it('denies the dashboard while the browser is in exam kiosk mode', () => {
    useExamModeStore.getState().setExamKioskActive(true);

    renderDashboardRoute();

    expect(screen.getByText('Access denied')).toBeTruthy();
    expect(screen.queryByText('Admin dashboard')).toBeNull();
  });

  it('keeps the dashboard available to admins outside exam kiosk mode', () => {
    renderDashboardRoute();

    expect(screen.getByText('Admin dashboard')).toBeTruthy();
  });
});
