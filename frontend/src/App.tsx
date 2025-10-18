import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardLayout } from './layouts/DashboardLayout'
import { Dashboard } from './pages/Dashboard'
import { JobMatching } from './pages/JobMatching'
import { CandidateUpload } from './pages/CandidateUpload'
import { CandidatesList } from './pages/CandidatesList'
import { CandidateScreening } from './pages/CandidateScreening'
import { CandidateAssessment } from './pages/CandidateAssessment'
import { Login } from './pages/Login'
import { AuthCallback } from './pages/AuthCallback'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          
          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="matching" element={<JobMatching />} />
            <Route path="candidates" element={<CandidatesList />} />
            <Route path="upload" element={<CandidateUpload />} />
            <Route path="screening" element={<CandidateScreening />} />
            <Route path="assessment" element={<CandidateAssessment />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
