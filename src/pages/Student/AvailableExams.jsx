import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { availableExams, OpenExam } from '../../api/exam.api';
import { apiError } from '../../api/axios';
import Button from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { BookOpen, CalendarDays, Clock, Play } from 'lucide-react';
import { useExamModeStore } from '../../store/useExamModeStore';

export default function AvailableExams() {
  const navigate = useNavigate();
  const examStudentId = useExamModeStore((state) => state.examStudentId);
  const examStudentName = useExamModeStore((state) => state.examStudentName);
  const [exams, setExams] = useState([]);
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [openingExamId, setOpeningExamId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!examStudentId) {
      navigate('/students', { replace: true });
      return undefined;
    }

    let active = true;
    availableExams({ studentId: examStudentId })
      .then(({ data }) => {
        if (active) {
          setStudent(data.student);
          setExams(Array.isArray(data.exams) ? data.exams : []);
        }
      })
      .catch((err) => {
        if (active) setError(apiError(err, 'Could not load available exams.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [examStudentId, navigate]);

  const handleOpenExam = async (exam) => {
    setError('');
    setOpeningExamId(exam.id);
    try {
      if (exam.attemptStatus === 'submitted') {
        setError('You have already submitted this exam.');
        return;
      }

      const { data } = await OpenExam({ examId: exam.id, studentId: examStudentId });

      if (!data.examAccessToken) {
        throw new Error('The server did not return an exam session token.');
      }
      useExamModeStore.getState().setExamSession(data.examAccessToken, data.examMode);

      navigate(`/student/exams/${encodeURIComponent(exam.id)}/instructions`);
    } catch (err) {
      setError(apiError(err, 'Could not open the exam room.'));
      console.error('Open exam error:', err);
    } finally {
      setOpeningExamId('');
    }
  };

  useEffect(() => {
    const { mode } = useExamModeStore.getState();

    if (mode?.active && mode?.phase === 'in_exam') {
      navigate(`/student/exams/${encodeURIComponent(mode.examId)}/instructions`, { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-gray-900">Available Exams</h1>
          <p className="text-sm text-gray-500 mt-1">
            Choose an active exam available to this student.
          </p>
        </header>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Student: <strong className="text-gray-700">{student?.name || examStudentName || examStudentId}</strong>
              {' · '}ID: <strong className="text-gray-700">{student?.studentId || examStudentId}</strong>
            </p>
            <Button type="button" onClick={() => navigate('/students')} className="text-sm">
              Change student
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg border border-blue-100">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Exam Selection</h2>
              <p className="text-xs text-gray-500">Your class and subject eligibility are checked automatically.</p>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
              {error}
            </p>
          )}

          {isLoading ? (
            <p className="text-sm text-gray-500 flex items-center gap-2" role="status">
              <Spinner size="sm" />
              Loading exams…
            </p>
          ) : exams.length === 0 && !error ? (
            <p className="text-sm text-gray-500">There are no active exams available for this student.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {exams.map((exam) => (
                <article key={exam.id} className="rounded-xl border border-gray-200 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                        {exam.typeLabel || exam.type}
                      </p>
                      <h3 className="text-lg font-semibold text-gray-900 mt-1">{exam.subject}</h3>
                      <p className="text-sm text-gray-600">{exam.title}</p>
                    </div>
                    <BookOpen className="w-5 h-5 text-blue-600 shrink-0" />
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4" />
                      {exam.date || 'Date not set'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {exam.time || 'Time not set'}
                    </span>
                    {exam.duration && <span>{exam.duration}</span>}
                  </div>
                  <Button
                    type="button"
                    disabled={openingExamId !== '' || exam.attemptStatus === 'submitted'}
                    onClick={() => handleOpenExam(exam)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {openingExamId === exam.id ? (
                      <>
                        <Spinner size="sm" />
                        Opening…
                      </>
                    ) : exam.attemptStatus === 'submitted' ? (
                      'Already submitted'
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Opt in for exam
                      </>
                    )}
                  </Button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}