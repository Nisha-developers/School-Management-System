import { lazy, Suspense } from 'react';
import { LoadingScreen } from '../components/common/Spinner';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const Session = lazy(() => import('../pages/Dashboard/Session/Session'));
const Login = lazy(() => import('../pages/Login'));
const AdminSignup = lazy(() => import('../pages/AdminSignup'));
const Error = lazy(() => import('../pages/Error'));
const Step1SchoolInfo = lazy(() => import('../pages/SchoolSetup/Step1SchoolInfo'));
const Step2Arms = lazy(() => import('../pages/SchoolSetup/Step2Arms'));
const Step3Classes = lazy(() => import('../pages/SchoolSetup/Step3Classes'));
const Step4Subjects = lazy(() => import('../pages/SchoolSetup/Step4Subjects'));
const ExamWaiting = lazy(() => import('../pages/Student/ExamWaiting'));
const DashboardLayout = lazy(() => import('../components/Layout/DashboardLayout'));
const Overview = lazy(() => import('../pages/Dashboard/Overview'));
const Students = lazy(() => import('../pages/Dashboard/Students'));
const ObjExam = lazy(() => import('../pages/Dashboard/Exams/ObjExam'));
const TheoryExam = lazy(() => import('../pages/Dashboard/Exams/TheoryExam'));
const QuestionImport = lazy(() => import('../pages/Dashboard/Exams/QuestionImport'));
const ViewResults = lazy(() => import('../pages/Dashboard/Results/ViewResults'));
const RecordTheoryMarks = lazy(() => import('../pages/Dashboard/Results/RecordTheoryMarks'));
const PastResults = lazy(() => import('../pages/Dashboard/Results/PastResults'));
const SchoolSettings = lazy(() => import('../pages/Dashboard/Settings/SchoolSettings'));
const ArmSettings = lazy(() => import('../pages/Dashboard/Settings/ArmSettings'));
const SubjectSettings = lazy(() => import('../pages/Dashboard/Settings/SubjectSettings'));
const DeleteSchool = lazy(() => import('../pages/Dashboard/Settings/DeleteSchool'));
const StudentDashboard = lazy(() => import('../pages/Student/StudentDashboard'));
const AvailableExams = lazy(() => import('../pages/Student/AvailableExams'));
const ExamInstructions = lazy(() => import('../pages/Student/ExamInstructions'));
const TakeExam = lazy(() => import('../pages/Student/TakeExam'));
const MyResults = lazy(() => import('../pages/Student/MyResults'));
const Admin = lazy(() => import('../pages/Dashboard/Admin/Admin'));
const Superior = lazy(() => import('../pages/Dashboard/Admin/Superior'));
const Activities = lazy(() => import('../pages/Dashboard/Activities'));
const ReviewResults = lazy(() => import('../pages/Dashboard/Results/ReviewResults'));
const Homepage = lazy(() => import('../pages/Homepage/Homepage'));
const Help = lazy(() => import('../pages/Homepage/Help'));
const StudentLogin = lazy(() => import('../pages/Student/StudentLogin'));
const ExamStudentId = lazy(() => import('../pages/Student/ExamStudentId'));
const ForgotPassword = lazy(() => import('../pages/ForgetPassword'));
const ResetPassword = lazy(() => import('../pages/ResetPassword'));
const ExamCompleted = lazy(() => import('../pages/Student/ExamCompleted'));

const ADMIN_ROLES = ['admin', 'super_admin'];

export default function AppRoutes() {
  const question1 = ['name', 'motto', 'address', 'phone'];
  const question2 = ['email', 'HeadLine', 'Description', 'Logo'];

  return (
    <Suspense fallback={<LoadingScreen message="Loading page…" />}>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Homepage />} />
      <Route path="/help" element={<Help />} />
      <Route
        path="/error"
        element={<Error code="403" title="Access Denied" message="You are not allowed to perform these activities." />}
      />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<AdminSignup />} />
      {/* Reset Password */}
       <Route path="/forgetPassword" element={<ForgotPassword />} />
       <Route path="/admin/reset-password/:id" element={<ResetPassword />} />
       
      {/* School setup wizard (only works while no school exists) */}
      <Route path="/school-setup/info" element={<Step1SchoolInfo fields={question1} />} />
      <Route path="/school-setup/info2" element={<Step1SchoolInfo fields={question2} />} />
      <Route path="/school-setup/classes" element={<Step3Classes />} />
      <Route path="/school-setup/arms" element={<Step2Arms />} />
      <Route path="/school-setup/subjects" element={<Step4Subjects />} />

      {/* Student */}
      <Route path="/student/login" element={<StudentLogin />} />
      <Route
        path="/student"
        element={
          <ProtectedRoute
            allowedRoles={ADMIN_ROLES}
            unauthenticatedPath="/error"
            unauthorizedPath="/error"
          >
            <ExamStudentId />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/dashboard"
        element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>}
      />
      <Route
        path="/student/exam"
        element={
          <ProtectedRoute
            allowedRoles={ADMIN_ROLES}
            unauthenticatedPath="/error"
            unauthorizedPath="/error"
          >
            <AvailableExams />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/instructions"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES} unauthenticatedPath="/error" unauthorizedPath="/error">
            <ExamInstructions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/take"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES} unauthenticatedPath="/error" unauthorizedPath="/error">
            <TakeExam />
          </ProtectedRoute>
        }
      />
      <Route
        path="student/completed/exam"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES} unauthenticatedPath="/error" unauthorizedPath="/error">
            <ExamCompleted />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/results"
        element={<ProtectedRoute allowedRoles={['student']}><MyResults /></ProtectedRoute>}
      />
      <Route path="/student/waiting" element={<ProtectedRoute allowedRoles={['student']}><ExamWaiting /></ProtectedRoute>} />
      
      {/* Admin dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={ADMIN_ROLES}
            unauthenticatedPath="/error"
            unauthorizedPath="/error"
          >
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="students" element={<Students />} />
        <Route path="activity" element={<Activities />} />

        <Route path="exams/obj" element={<ObjExam />} />
        <Route path="exams/obj/create" element={<Navigate to="/dashboard/exams/obj" replace />} />
        <Route path="exams/obj/:id/import" element={<QuestionImport />} />
        <Route path="exams/theory" element={<TheoryExam />} />
        <Route path="exams/theory/create" element={<Navigate to="/dashboard/exams/theory" replace />} />
        <Route path="exams/theory/:id/import" element={<QuestionImport examType="theory" />} />

        <Route path="results" element={<ViewResults />} />
        <Route path="results/theory" element={<RecordTheoryMarks />} />
        <Route path="results/past" element={<PastResults />} />
        <Route path="results/review" element={<ReviewResults />} />
  <Route
          path="session"
          element={<ProtectedRoute allowedRoles={['super_admin']}><Session /></ProtectedRoute>}
        />
        <Route
          path="admin"
          element={<ProtectedRoute allowedRoles={['super_admin']}><Admin /></ProtectedRoute>}
        />
        <Route path="admin/superior" element={<Superior />} />

        <Route path="settings/school" element={<SchoolSettings />} />
        <Route path="settings/arms" element={<ArmSettings />} />
        <Route path="settings/subjects" element={<SubjectSettings />} />
        <Route path="settings/delete" element={<DeleteSchool />} />
      </Route>

      <Route path="*" element={<Error />} />
    </Routes>
    </Suspense>
  );
}
