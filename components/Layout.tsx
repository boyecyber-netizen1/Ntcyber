import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext, SchoolContext, ThemeContext } from '../App';
import { Shield, LogOut, GraduationCap, LayoutDashboard, Award, Users, Briefcase, Sun, Moon, BarChart2, Star, Book, PenTool, UserCheck, Send, Instagram, Phone } from 'lucide-react';
import { UserRole } from '../types';
import { AIAssistant } from './AIAssistant';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authState, logout } = useContext(AuthContext);
  const { school } = useContext(SchoolContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isPublic = location.pathname === '/' || location.pathname === '/login-student' || location.pathname === '/login-admin' || location.pathname === '/register-school' || location.pathname === '/about';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-blue-600 dark:text-blue-500" />
                <div className="flex flex-col">
                <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">NT-CYBER</span>
                {school && (
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                    {school.name}
                    </span>
                )}
                </div>
            </Link>
          </div>

          <nav className="flex items-center gap-4">
            
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Dynamic Role-Based Links */}
            {authState.isAuthenticated && (
              <>
                {/* Admin Links */}
                {authState.role === UserRole.ADMIN && (
                   <>
                    <Link to="/admin/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <LayoutDashboard className="w-4 h-4" /> <span className="hidden sm:inline">Dashboard</span>
                    </Link>
                    <Link to="/admin/teachers" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <Briefcase className="w-4 h-4" /> <span className="hidden sm:inline">Teachers</span>
                    </Link>
                    <Link to="/admin/students" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <Users className="w-4 h-4" /> <span className="hidden sm:inline">Students</span>
                    </Link>
                   </>
                )}

                {/* Director Links */}
                {authState.role === UserRole.DIRECTOR && (
                   <Link to="/director/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <Briefcase className="w-4 h-4" /> <span className="hidden sm:inline">Director Dashboard</span>
                    </Link>
                )}

                {/* Teacher Links */}
                {authState.role === UserRole.TEACHER && (
                   <Link to="/teacher/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <PenTool className="w-4 h-4" /> <span className="hidden sm:inline">Results Portal</span>
                    </Link>
                )}

                {/* Student Links */}
                {authState.role === UserRole.STUDENT && (
                   <>
                    <Link to="/student/filter" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <Star className="w-4 h-4" /> <span className="hidden sm:inline">Rate Teachers</span>
                    </Link>
                    <Link to="/student/analytics" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <BarChart2 className="w-4 h-4" /> <span className="hidden sm:inline">My Analytics</span>
                    </Link>
                   </>
                )}

                {/* Parent Links */}
                {authState.role === UserRole.PARENT && (
                   <Link to="/parent/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <UserCheck className="w-4 h-4" /> <span className="hidden sm:inline">Parent Portal</span>
                   </Link>
                )}
                
                {/* Common Resource Link for all Authenticated Users */}
                <Link to="/resources/textbooks" className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <Book className="w-4 h-4" /> <span className="hidden sm:inline">Textbooks</span>
                </Link>
              </>
            )}
            
            {/* Common Links (Visible if school is selected) */}
            {school && (
                <Link to="/hall-of-excellence" className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  <Award className="w-4 h-4" /> <span className="hidden sm:inline">Hall of Excellence</span>
                </Link>
            )}

            {/* Authentication Buttons */}
            {authState.isAuthenticated ? (
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
               !isPublic && school && (
                <div className="flex gap-2">
                     <Link to="/login-student" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors">
                        Student Login
                    </Link>
                </div>
               )
            )}
          </nav>
        </div>
      </header>

      {/* Main Content with Transition Animation */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors duration-200">
        <div key={location.pathname} className="page-transition">
           {children}
        </div>
      </main>
      
      {/* AI Assistant available for staff */}
      <AIAssistant />

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-10 mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              {/* Brand & Copyright */}
              <div className="text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                      <Shield className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                      <span className="font-bold text-lg text-slate-900 dark:text-white">NT-CYBER</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Empowering Education through Quality Analytics.</p>
                  <p className="text-xs text-slate-400 dark:text-slate-600">© 2024 NT-CYBER.</p>
              </div>

              {/* Links */}
              <div className="flex flex-col items-center md:items-start gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-2">Quick Links</h4>
                  <Link to="/about" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About & Contact</Link>
                  <a href="#" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Privacy Policy</a>
                  <a href="#" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Terms of Service</a>
                  {!authState.isAuthenticated && <Link to="/login-admin" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Admin Login</Link>}
              </div>

              {/* Contact Icons */}
              <div className="flex flex-col items-center md:items-end">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-4">Connect With Us</h4>
                  <div className="flex gap-4">
                      <a href="https://t.me/ffqew" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors" title="Telegram: @ffqew">
                          <Send className="w-5 h-5" />
                      </a>
                      <a href="https://instagram.com/ntcyber_" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-pink-600 hover:bg-pink-100 dark:hover:bg-pink-900/50 transition-colors" title="Instagram: @ntcyber_">
                          <Instagram className="w-5 h-5" />
                      </a>
                      <a href="tel:0906703247" className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-green-600 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors" title="Call: 0906703247">
                          <Phone className="w-5 h-5" />
                      </a>
                  </div>
                  <p className="text-xs text-slate-400 mt-3 font-mono">0906 70 32 47</p>
              </div>
          </div>
          
          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 text-center">
             <span className="flex items-center justify-center gap-1 text-xs text-slate-400"><GraduationCap className="w-3 h-3" /> Education First</span>
          </div>
        </div>
      </footer>
    </div>
  );
};