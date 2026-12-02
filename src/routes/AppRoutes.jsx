import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import Session from '../pages/Dashboard/Session/Session';

import Login from '../pages/Login';
import AdminSignup from '../pages/AdminSignup';

import Error from '../pages/Error';
import ExamLogin from '../pages/ExamLogin';


import Step1SchoolInfo from '../pages/SchoolSetup/Step1SchoolInfo';
import Step2Arms from '../pages/SchoolSetup/Step2Arms';
import Step3Classes from '../pages/SchoolSetup/Step3Classes';
import Step4Subjects from '../pages/SchoolSetup/Step4Subjects';
import ExamWaiting from '../pages/Student/ExamWaiting';

import DashboardLayout from '../components/Layout/DashboardLayout';
import Overview from '../pages/Dashboard/Overview';
import Students from '../pages/Dashboard/Students';
import ObjExam from '../pages/Dashboard/Exams/ObjExam';
import TheoryExam from '../pages/Dashboard/Exams/TheoryExam';
import QuestionImport from '../pages/Dashboard/Exams/QuestionImport';
import ViewResults from '../pages/Dashboard/Results/ViewResults';
import RecordTheoryMarks from '../pages/Dashboard/Results/RecordTheoryMarks';
import PastResults from '../pages/Dashboard/Results/PastResults';
import SchoolSettings from '../pages/Dashboard/Settings/SchoolSettings';
import ArmSettings from '../pages/Dashboard/Settings/ArmSettings';
import SubjectSettings from '../pages/Dashboard/Settings/SubjectSettings';
import DeleteSchool from '../pages/Dashboard/Settings/DeleteSchool';
import StudentDashboard from '../pages/Student/StudentDashboard';
import AvailableExams from '../pages/Student/AvailableExams';
import ExamInstructions from '../pages/Student/ExamInstructions';
import TakeExam from '../pages/Student/TakeExam';
import MyResults from '../pages/Student/MyResults';
import Admin from '../pages/Dashboard/Admin/Admin';
import Superior from '../pages/Dashboard/Admin/Superior';
import Activities from '../pages/Dashboard/Activities';
import ReviewResults from '../pages/Dashboard/Results/ReviewResults';
import Homepage from '../pages/Homepage/Homepage';
import Help from '../pages/Homepage/Help';
import StudentLogin from '../pages/Student/StudentLogin';
import ForgotPassword from '../pages/ForgetPassword';
import ResetPassword from '../pages/ResetPassword';
import ExamCompleted from '../pages/Student/ExamCompleted';

const ADMIN_ROLES = ['admin', 'super_admin'];

export default function AppRoutes() {
  const question1 = ['name', 'motto', 'address', 'phone'];
  const question2 = ['email', 'HeadLine', 'Description', 'Logo'];

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Homepage />} />
      <Route path="/help" element={<Help />} />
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
        path="/student/dashboard"
        element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>}
      />
      <Route
        path="/exams/rooms"
        element={<ProtectedRoute allowedRoles={['exam_operator']} StudentStrict><AvailableExams /></ProtectedRoute>}
      />
      <Route
        path="/student/exams/:id/instructions"
        element={<ProtectedRoute allowedRoles={['exam_operator']}><ExamInstructions /></ProtectedRoute>}
      />
      <Route
        path="/student/exams/:id/take"
        element={<ProtectedRoute allowedRoles={['exam_operator']}><TakeExam /></ProtectedRoute>}
      />
      <Route
        path="student/completed/exam"
        element={<ProtectedRoute allowedRoles={['exam_operator']}><ExamCompleted /></ProtectedRoute>}
      />
      <Route
        path="/student/results"
        element={<ProtectedRoute allowedRoles={['student']}><MyResults /></ProtectedRoute>}
      />
      <Route path="/student/waiting" element={<ProtectedRoute allowedRoles={['student']}><ExamWaiting /></ProtectedRoute>} />
      <Route path="/Admin/exams/Login" element={<ExamLogin />} />
      
      {/* Admin dashboard */}
      <Route
        path="/dashboard"
        element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><DashboardLayout /></ProtectedRoute>}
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
  );
}
