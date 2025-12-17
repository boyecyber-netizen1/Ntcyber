import React, { useState, useContext, useEffect } from 'react';
import { AuthContext, SchoolContext } from '../App';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Loader2, ShieldCheck, Eye, EyeOff, AlertCircle, School as SchoolIcon } from 'lucide-react';
import { UserRole, School } from '../types';

export const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // School selection state for standalone login
  const { school, setSchool } = useContext(SchoolContext);
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [loadingSchools, setLoadingSchools] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Load schools if no school is selected in context
  useEffect(() => {
    if (!school) {
        setLoadingSchools(true);
        api.getSchools().then((data) => {
            setSchools(data);
            setLoadingSchools(false);
        });
    } else {
        setSelectedSchoolId(school.id);
    }
  }, [school]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchoolId) {
        setError("Please select a school first.");
        return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await api.staffLogin(username, password, selectedSchoolId);
      if (result.success && result.user) {
        // Ensure global context is updated
        if (!school) {
            const s = schools.find(sch => sch.id === selectedSchoolId);
            if (s) setSchool(s);
        }

        login(result.user, result.user.role as UserRole);
        
        // Route based on role
        if (result.user.role === UserRole.DIRECTOR) {
            navigate('/director/dashboard');
        } else if (result.user.role === UserRole.TEACHER) {
            navigate('/teacher/dashboard');
        } else {
            navigate('/admin/dashboard');
        }
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Login failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const currentSchoolName = school ? school.name : schools.find(s => s.id === selectedSchoolId)?.name || 'Select School';

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-10 rounded-2xl shadow-2xl dark:shadow-none border border-slate-100 dark:border-slate-700 transition-colors">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            School Staff Portal
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {school ? `Secure access for ${school.name}` : 'Access for Admin, Directors & Teachers'}
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800 flex items-start gap-3">
             <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
             <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            
            {/* School Selector if not pre-selected */}
            {!school && (
                <div>
                  <label htmlFor="school" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Select School
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <SchoolIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <select
                        id="school"
                        required
                        className="appearance-none block w-full pl-10 pr-10 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white sm:text-sm"
                        value={selectedSchoolId}
                        onChange={(e) => setSelectedSchoolId(e.target.value)}
                        disabled={loadingSchools}
                    >
                        <option value="">-- Choose Your School --</option>
                        {schools.map(s => (
                            <option key={s.id} value={s.id}>{s.name} ({s.region})</option>
                        ))}
                    </select>
                    {loadingSchools && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                        </div>
                    )}
                  </div>
                </div>
            )}

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="appearance-none block w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-shadow sm:text-sm"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="appearance-none block w-full pl-10 pr-10 py-3 border border-slate-300 dark:border-slate-600 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-shadow sm:text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none p-1"
                        tabIndex={-1}
                    >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
            >
               {loading ? (
                   <span className="flex items-center gap-2">
                       <Loader2 className="animate-spin h-5 w-5" /> Signing In...
                   </span>
               ) : (
                   'Sign In'
               )}
            </button>
          </div>
        </form>
      
        <div className="text-center mt-6">
            <p className="text-xs text-slate-400 dark:text-slate-500">
            Authorized personnel only. Access logs are monitored for security.
            </p>
            <button 
                onClick={() => navigate('/register-school')} 
                className="mt-4 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
                Register a new school?
            </button>
        </div>
      </div>
    </div>
  );
};