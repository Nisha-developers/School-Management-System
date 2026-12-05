import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { availableExams } from '../../api/exam.api';
import { apiError } from '../../api/axios';
import { useExamModeStore } from '../../store/useExamModeStore';
import Button from '../../components/common/Button';
// If you moved Spinner into Loading.jsx, change this line to:
// import { Spinner } from '../../components/common/Loading';
import { Spinner } from '../../components/common/Spinner';
import { AlertCircle, ArrowRight, GraduationCap, User, Monitor } from 'lucide-react';

/* -------- small hook: true when viewport is < 1024px -------- */
function useIsSmallScreen() {
  const [isSmall, setIsSmall] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const onResize = () => setIsSmall(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isSmall;
}

/* -------- "use a desktop" screen -------- */
function DesktopRequiredScreen() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center">
            <Monitor className="w-7 h-7 text-amber-600" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Desktop required</h1>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          This exam screen is only available on a desktop or laptop
          (screen width 1024px or wider). Please switch to a computer to continue.
        </p>
        <p className="text-xs text-gray-400 mt-4">
          Current width: {typeof window !== 'undefined' ? window.innerWidth : '—'}px
        </p>
      </div>
    </div>
  );
}

export default function ExamStudentId() {
  const navigate = useNavigate();
  const mode = useExamModeStore((state) => state.mode);
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSmall = useIsSmallScreen();

  useEffect(() => {
    if (mode?.active && mode.examId) {
      navigate(`/student/exams/${encodeURIComponent(mode.examId)}/instructions`, { replace: true });
    } else {
      useExamModeStore.getState().clear();
      useExamModeStore.getState().setExamKioskActive(true);
    }
  }, [mode, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const { data } = await availableExams({ studentId: studentId.trim() });
      useExamModeStore.getState().clear();
      useExamModeStore.getState().setExamStudent(data.student);
      navigate('/student/exam', { replace: true });
    } catch (err) {
      setError(apiError(err, 'Could not verify this Student ID.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- gate by screen size -------- */
  if (isSmall) return <DesktopRequiredScreen />;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-blue-600" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Student Examination</h1>
          <p className="text-sm text-gray-500 mt-1">Enter your Student ID to view your active exams.</p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-100 rounded-lg mb-5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="text-xs text-red-700 leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-gray-400" />
              Student ID
            </span>
            <input
              type="text"
              autoComplete="off"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              placeholder="e.g. SCH/SS2/A/001"
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>

          <Button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2">
            {isSubmitting ? (
              <>
                <Spinner size="sm" />
                Checking…
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}