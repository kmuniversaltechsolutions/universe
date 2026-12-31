import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UniVerseHomePage } from './pages/UniVerseHomePage';
import { UniVerseAboutPage } from './pages/UniVerseAboutPage';
import { UniVerseCoursesPage } from './pages/UniVerseCoursesPage';
import { UniVerseCourseDetailPage } from './pages/UniVerseCourseDetailPage';
import { UniVerseCourseEnrollPage } from './pages/UniVerseCourseEnrollPage';
import { UniVerseCourseLearnPage } from './pages/UniVerseCourseLearnPage';
import { UniVerseWorkshopsPage } from './pages/UniVerseWorkshopsPage';
import { UniVerseInternshipsPage } from './pages/UniVerseInternshipsPage';
import { UniVerseContactPage } from './pages/UniVerseContactPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import type { Role } from './types';

const ProtectedRoute: React.FC<{ role: Role; children: React.ReactNode }> = ({
  role,
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    const target =
      user.role === 'Admin' ? '/admin' : user.role === 'Faculty' ? '/faculty' : '/student';
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<UniVerseHomePage />} />
          <Route path="/about" element={<UniVerseAboutPage />} />
          <Route path="/courses" element={<UniVerseCoursesPage />} />
          <Route path="/courses/:courseId" element={<UniVerseCourseDetailPage />} />
          <Route path="/courses/:courseId/enroll" element={<UniVerseCourseEnrollPage />} />
          <Route path="/courses/:courseId/learn" element={<UniVerseCourseLearnPage />} />
          <Route path="/workshops" element={<UniVerseWorkshopsPage />} />
          <Route path="/internships" element={<UniVerseInternshipsPage />} />
          <Route path="/contact" element={<UniVerseContactPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/student"
            element={
              <ProtectedRoute role="Student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty"
            element={
              <ProtectedRoute role="Faculty">
                <FacultyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="Admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
