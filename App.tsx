import React, { useState, createContext, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { StudentLogin } from './pages/StudentLogin';
import { AdminLogin } from './pages/AdminLogin';
import { TeacherSelection } from './pages/student/TeacherSelection';
import { TeacherDetail } from './pages/TeacherDetail';
import { StudentAnalyticsDashboard } from './pages/student/StudentAnalytics';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageTeachers } from './pages/admin/ManageTeachers';
import { DirectorDashboard } from './pages/director/DirectorDashboard';
import { HallOfExcellence } from './pages/HallOfExcellence';
import { RegisterSchool } from './pages/RegisterSchool';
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

  // Global State
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: UserRole.GUEST,
    isAuthenticated: false,
    schoolId: null
  });
  
  const [school, setSchool] = useState<School | null>(null);

  // Actions
  const login = (user: any, role: UserRole) => {
    setAuthState({
      user,
      role,
      isAuthenticated: true,
      schoolId: school?.id || null
    });
  };

  const logout = () => {
    setAuthState({
      user: null,
      role: UserRole.GUEST,
      isAuthenticated: false,
      schoolId: null
    });
    setSchool(null as any); // Optional: clear school on logout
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
                <Route path="/login-student" element={<StudentLogin />} />
                <Route path="/login-admin" element={<AdminLogin />} />
                <Route path="/register-school" element={<RegisterSchool />} />
                
                <Route path="/hall-of-excellence" element={<HallOfExcellence />} />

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
                      <TeacherDetail />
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