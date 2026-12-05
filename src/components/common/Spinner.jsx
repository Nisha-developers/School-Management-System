// src/components/common/Loading.jsx
import { useEffect, useState } from 'react';

/* ------------------------------------------------------------------ */
/* #1 — Simple full-page spinner                                       */
/* ------------------------------------------------------------------ */
export function LoadingScreen({ message = 'Loading…' }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* #2 — Branded full-page loader (logo + spinner + name)               */
/* ------------------------------------------------------------------ */
export function BrandedLoader({ message = 'Loading…', appName = 'CBT' }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold shadow-lg">
        {appName.charAt(0)}
      </div>
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">{message}</p>
        <p className="text-xs text-gray-400 mt-1">Please wait a moment…</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* #3 — Skeleton page (grid of cards)                                  */
/* ------------------------------------------------------------------ */
export function SkeletonPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-gray-200 rounded-lg" />
        <div className="h-4 w-96 bg-gray-200 rounded" />

        <div className="flex gap-2">
          <div className="h-10 w-40 bg-gray-200 rounded-lg" />
          <div className="h-10 w-40 bg-gray-200 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="h-6 w-48 bg-gray-200 rounded" />
              <div className="h-20 bg-gray-100 rounded" />
              <div className="h-4 w-32 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* #3b — Skeleton for a single question card (student exam page)       */
/* ------------------------------------------------------------------ */
export function QuestionSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 lg:p-8 animate-pulse space-y-4">
      <div className="h-4 w-40 bg-gray-200 rounded" />
      <div className="h-24 bg-gray-100 rounded-lg" />
      <div className="h-6 w-3/4 bg-gray-200 rounded" />
      <div className="space-y-3 pt-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* #4 — Inline spinner (for buttons / small sections)                  */
/* ------------------------------------------------------------------ */
export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-4', lg: 'w-12 h-12 border-4' };
  return (
    <div className={`${sizes[size]} border-blue-200 border-t-blue-600 rounded-full animate-spin ${className}`} />
  );
}

/* ------------------------------------------------------------------ */
/* #5 — Thin top-of-viewport progress bar                              */
/* ------------------------------------------------------------------ */
export function TopProgressBar({ active }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) { setProgress(0); return; }
    setProgress(10);
    const t1 = setTimeout(() => setProgress(60), 200);
    const t2 = setTimeout(() => setProgress(85), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  if (!active) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent">
      <div
        className="h-full bg-blue-600 transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hook — only show a skeleton after `delay` ms (avoids flicker)       */
/* ------------------------------------------------------------------ */
export function useDelayedLoading(loading, delay = 300) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!loading) { setShow(false); return; }
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, [loading, delay]);

  return show;
}