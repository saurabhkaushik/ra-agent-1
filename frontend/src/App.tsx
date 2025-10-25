import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardLayout } from './layouts/DashboardLayout'
import Website from './pages/Website'
import { Dashboard } from './pages/Dashboard'
import { ProfileSearch } from './pages/ProfileSearch'
import { JobMatching } from './pages/JobMatching'
import { CandidateUpload } from './pages/CandidateUpload'
import { CandidatesList } from './pages/CandidatesList'
import { CandidateScreening } from './pages/CandidateScreening'
import { CandidateAssessment } from './pages/CandidateAssessment'
import { ChatWithProfiles } from './pages/ChatWithProfiles'
import { JobDescriptions } from './pages/JobDescriptions'
import AssessmentReports from './pages/AssessmentReports'
import Management from './pages/Management'
import AdminDashboard from './pages/AdminDashboard'
import { Login } from './pages/Login'
import Register from './pages/Register'
import { AuthCallback } from './pages/AuthCallback'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Website />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected App under /app */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="profile-search" element={<ProfileSearch />} />
            <Route path="matching" element={<JobMatching />} />
            <Route path="job-descriptions" element={<JobDescriptions />} />
            <Route path="assessment-reports" element={<AssessmentReports />} />
            <Route path="management" element={<Management />} />
            <Route path="chat" element={<ChatWithProfiles />} />
            <Route path="candidates" element={<CandidatesList />} />
            <Route path="upload" element={<CandidateUpload />} />
            <Route path="screening" element={<CandidateScreening />} />
            <Route path="assessment" element={<CandidateAssessment />} />
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
