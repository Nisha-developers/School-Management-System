import { Outlet } from 'react-router-dom';
import { Suspense, useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { SkeletonPage } from '../common/Spinner';

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 min-w-0 w-0 flex flex-col">
        <Header openNav={setIsSidebarOpen} />
        <main className="p-6 flex-1 min-w-0">
          <Suspense fallback={<SkeletonPage />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}