import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Meetings = lazy(() => import('./pages/Meetings'))
const CreateMeeting = lazy(() => import('./pages/CreateMeeting'))
const MeetingDetails = lazy(() => import('./pages/MeetingDetails'))
const LiveMeeting = lazy(() => import('./pages/LiveMeeting'))
const Directory = lazy(() => import('./pages/Directory'))
const Analytics = lazy(() => import('./pages/Analytics'))
const AIInsights = lazy(() => import('./pages/AIInsights'))
const MeetingInsights = lazy(() => import('./pages/MeetingInsights'))

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
)

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/meetings" element={<PrivateRoute><Meetings /></PrivateRoute>} />
            <Route path="/meetings/create" element={<PrivateRoute><CreateMeeting /></PrivateRoute>} />
            <Route path="/meetings/:id" element={<PrivateRoute><MeetingDetails /></PrivateRoute>} />
            <Route path="/meetings/:id/live" element={<PrivateRoute><LiveMeeting /></PrivateRoute>} />
            <Route path="/meetings/:id/ai-insights" element={<PrivateRoute><AIInsights /></PrivateRoute>} />
            <Route path="/directory" element={<PrivateRoute><Directory /></PrivateRoute>} />
            <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
            <Route path="/insights" element={<PrivateRoute><MeetingInsights /></PrivateRoute>} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  )
}

export default App
