import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ROLES } from '../utils/constants.js'
import ProtectedRoute from './ProtectedRoute.jsx'
import RoleRoute from './RoleRoute.jsx'

import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import Landing from '../pages/public/Landing.jsx'
import PublicProfile from '../pages/public/PublicProfile.jsx'
import Login from '../pages/auth/Login.jsx'
import Register from '../pages/auth/Register.jsx'
import ForgotPassword from '../pages/auth/ForgotPassword.jsx'
import ResetPassword from '../pages/auth/ResetPassword.jsx'
import RoleHome from '../pages/RoleHome.jsx'
import NotFound from '../pages/NotFound.jsx'

import StudentDashboard from '../pages/student/Dashboard.jsx'
import StudentCertificates from '../pages/student/Certificates.jsx'
import StudentGPA from '../pages/student/GPA.jsx'
import StudentResume from '../pages/student/Resume.jsx'
import StudentProfile from '../pages/student/Profile.jsx'

import AdminDashboard from '../pages/admin/Dashboard.jsx'
import AdminVerification from '../pages/admin/Verification.jsx'
import AdminAuditLog from '../pages/admin/AuditLog.jsx'

import EmployerSearch from '../pages/employer/Search.jsx'
import EmployerCandidateProfile from '../pages/employer/CandidateProfile.jsx'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/profile/:id" element={<PublicProfile />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<RoleHome />} />

            <Route element={<RoleRoute allow={[ROLES.STUDENT]} />}>
              <Route path="student" element={<StudentDashboard />} />
              <Route path="student/certificates" element={<StudentCertificates />} />
              <Route path="student/gpa" element={<StudentGPA />} />
              <Route path="student/resume" element={<StudentResume />} />
              <Route path="student/profile" element={<StudentProfile />} />
            </Route>

            <Route element={<RoleRoute allow={[ROLES.ADMIN]} />}>
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/verification" element={<AdminVerification />} />
              <Route path="admin/audit" element={<AdminAuditLog />} />
            </Route>

            <Route element={<RoleRoute allow={[ROLES.EMPLOYER]} />}>
              <Route path="employer/search" element={<EmployerSearch />} />
              <Route
                path="employer/candidate/:id"
                element={<EmployerCandidateProfile />}
              />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

