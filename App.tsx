import React, { useState, createContext, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { StudentLogin } from './pages/StudentLogin';
import { AdminLogin } from './pages/AdminLogin';
import { TeacherSelection } from './pages/student/TeacherSelection';
import { TeacherDetail } from './pages/TeacherDetail';
import { StudentAnalyticsDashboard } from './pages/student/StudentAnalytics';
import { ParentDashboard } from './pages/parent/ParentDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Subscription } from './pages/admin/Subscription';
import { ManageTeachers } from './pages/admin/ManageTeachers';
import { ManageStudents } from './pages/admin/ManageStudents';
import { DirectorDashboard } from './pages/director/DirectorDashboard';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { HallOfExcellence } from './pages/HallOfExcellence';
import { RegisterSchool } from './pages/RegisterSchool';
import { TextbookRepository } from './pages/resources/TextbookRepository';
import { AboutContact } from './pages/AboutContact';
import { RatingForm } from './pages/student/RatingForm';
import { AuthState, UserRole, School } from './types';

// --- Theme Context ---
export const ThemeContext = createContext<{
  isDarkMode: boolean;
  toggleTheme: () => void;
}>({
  isDarkMode: false,
  toggleTheme: () => {},
});

// --- Auth & School Context ---
export const AuthContext = createContext<{
  authState: AuthState;
  login: (user: any, role: UserRole) => void;
  logout: () => void;
}>({
  authState: { user: null, role: UserRole.GUEST, isAuthenticated: false, schoolId: null },
  login: () => {},
  logout: () => {},
});

export const SchoolContext = createContext<{
  school: School | null;
  setSchool: (school: School) => void;
}>({
  school: null,
  setSchool: () => {},
});

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: UserRole; allowedRoles?: UserRole[] }> = ({ 
  children, 
  requiredRole,
  allowedRoles
}) => {
  const { authState } = React.useContext(AuthContext);

  if (!authState.isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Check specific single role
  if (requiredRole && authState.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // Check list of allowed roles
  if (allowedRoles && !allowedRoles.includes(authState.role)) {
      return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage or system preference on init
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nt_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('nt_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('nt_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Global State Initialization with Persistence
  const [authState, setAuthState] = useState<AuthState>(() => {
    if (typeof window !== 'undefined') {
      const savedAuth = localStorage.getItem('nt_auth_state');
      if (savedAuth) {
        try {
          return JSON.parse(savedAuth);
        } catch (e) {
          console.error("Failed to parse auth state", e);
        }
      }
    }
    return {
      user: null,
      role: UserRole.GUEST,
      isAuthenticated: false,
      schoolId: null
    };
  });
  
  const [school, setSchoolState] = useState<School | null>(() => {
    if (typeof window !== 'undefined') {
      const savedSchool = localStorage.getItem('nt_school_context');
      if (savedSchool) {
        try {
          return JSON.parse(savedSchool);
        } catch (e) {
          console.error("Failed to parse school context", e);
        }
      }
    }
    return null;
  });

  // Custom setter to ensure persistence
  const setSchool = (newSchool: School) => {
    setSchoolState(newSchool);
    localStorage.setItem('nt_school_context', JSON.stringify(newSchool));
  };

  // Actions
  const login = (user: any, role: UserRole) => {
    const newAuthState = {
      user,
      role,
      isAuthenticated: true,
      schoolId: school?.id || user.schoolId || null
    };
    setAuthState(newAuthState);
    localStorage.setItem('nt_auth_state', JSON.stringify(newAuthState));
  };

  const logout = () => {
    const newAuthState = {
      user: null,
      role: UserRole.GUEST,
      isAuthenticated: false,
      schoolId: null
    };
    setAuthState(newAuthState);
    setSchoolState(null);
    localStorage.removeItem('nt_auth_state');
    localStorage.removeItem('nt_school_context');
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <AuthContext.Provider value={{ authState, login, logout }}>
        <SchoolContext.Provider value={{ school, setSchool }}>
          <HashRouter>
            <Layout>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/about" element={<AboutContact />} />
                <Route path="/login-student" element={<StudentLogin />} />
                <Route path="/login-admin" element={<AdminLogin />} />
                <Route path="/register-school" element={<RegisterSchool />} />
                
                <Route path="/hall-of-excellence" element={<HallOfExcellence />} />

                {/* Common Protected Routes */}
                <Route 
                  path="/resources/textbooks" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.DIRECTOR, UserRole.STUDENT, UserRole.TEACHER, UserRole.PARENT]}>
                      <TextbookRepository />
                    </ProtectedRoute>
                  } 
                />

                {/* Student Routes */}
                <Route 
                  path="/student/filter" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.STUDENT}>
                      <TeacherSelection />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/student/rate/:teacherId" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.STUDENT}>
                      <RatingForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/student/analytics" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.STUDENT}>
                      <StudentAnalyticsDashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Parent Routes */}
                <Route 
                  path="/parent/dashboard" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.PARENT}>
                      <ParentDashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Teacher Routes */}
                <Route 
                  path="/teacher/dashboard" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.TEACHER}>
                      <TeacherDashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Admin Routes */}
                <Route 
                  path="/admin/dashboard" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.ADMIN}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/teachers" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.ADMIN}>
                      <ManageTeachers />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/students" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.ADMIN}>
                      <ManageStudents />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/subscription" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.ADMIN}>
                      <Subscription />
                    </ProtectedRoute>
                  } 
                />

                {/* Director Routes */}
                <Route 
                  path="/director/dashboard" 
                  element={
                    <ProtectedRoute requiredRole={UserRole.DIRECTOR}>
                      <DirectorDashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Shared Protected Routes (Admin & Director) */}
                <Route 
                  path="/admin/teacher/:teacherId/edit" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.DIRECTOR]}>
                      <TeacherDetail />
                    </ProtectedRoute>
                  }
                />
                
              </Routes>
            </Layout>
          </HashRouter>
        </SchoolContext.Provider>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
};

export default App;