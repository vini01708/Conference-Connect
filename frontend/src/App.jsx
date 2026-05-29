import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import NavBar from './components/NavBar'
import SchedulePage from './pages/SchedulePage'
import ActiveSessionsPage from './pages/ActiveSessionsPage.jsx'
import LiveRoomPage from './pages/LiveRoomPage'

function App() {
  const { user, loading } = useAuth()

  if (loading) return null
  return (
    <> {/* Fragment, lets a return of multiple elements such as NavBar + Routes */}
      {user && <NavBar />}
      <Routes>
        {/* Structure for writing if statements in jsx
        if condition is true ... : else ....
        condition ? value if true : value if false */}
        <Route path="/login" element={!user ? <LoginPage/> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={user ? <DashboardPage/> : <Navigate to="/login" />} />
        <Route path="/mySchedule" element={user ? <SchedulePage /> : <Navigate to="/login" />} />
        <Route path="/activeSessions" element={user ? <ActiveSessionsPage /> : <Navigate to="/login" />} />
        <Route path="/live/:sessionId" element={user ? <LiveRoomPage /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
};

export default App;