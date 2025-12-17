import React, { useState, useContext } from 'react';
import { AuthContext, SchoolContext } from '../App';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Loader2, Mail, Users } from 'lucide-react';
import { UserRole } from '../types';

export const StudentLogin: React.FC = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [isParent, setIsParent] = useState(false);
  const [inputValue, setInputValue] = useState(''); // Stores email
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useContext(AuthContext);
  const { school } = useContext(SchoolContext);
  const navigate = useNavigate();

  if (!school) {
    navigate('/');
    return null;
  }

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Validation: Email only
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue)) {
        setError('Please enter a valid email address.');
        setLoading(false);
        return;
    }

    try {
      await api.requestOtp(inputValue, school.id);
      setStep(2);
    } catch (err) {
      setError('Failed to send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await api.verifyOtp(inputValue, otp, school.id, isParent);
      if (result.success && result.student) {
        if (isParent) {
            // Log in as parent, attach student info to the user object but role is PARENT
            login({ ...result.student, name: result.parentName || 'Parent', id: `p_${result.student.id}` }, UserRole.PARENT);
            navigate('/parent/dashboard');
        } else {
            login(result.student, UserRole.STUDENT);
            navigate('/student/filter'); // Go to filtering page
        }
      } else {
        // Display specific error from backend if available, otherwise generic
        setError(result.message || 'Invalid OTP or expired.');
      }
    } catch (err) {
      setError('Verification failed. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl dark:shadow-none border border-slate-100 dark:border-slate-700 transition-colors">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isParent ? 'Parent Portal' : 'Student Login'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">{school.name}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-900/50 flex items-center gap-2 animate-in fade-in">
             <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
             {error}
          </div>
        )}

        {step === 1 ? (
          <div>
            {/* Login Type Toggle */}
            <div className="flex justify-center mb-6">
                <button
                    onClick={() => setIsParent(!isParent)}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors bg-slate-100 dark:bg-slate-700/50 px-4 py-2 rounded-full"
                >
                    <Users className="w-4 h-4" />
                    Switch to {isParent ? 'Student' : 'Parent'} Login
                </button>
            </div>

            <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                </label>
                <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@school.edu.et"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    required
                    />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    We will send a 6-digit code via Email.
                </p>
                </div>
                <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <>Send Code <ArrowRight className="w-4 h-4" /></>}
                </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Enter OTP</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none tracking-widest text-lg"
                  required
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 text-center">Code sent to {inputValue}</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
               {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Verify & Login'}
            </button>
            <button 
              type="button" 
              onClick={() => {
                  setStep(1);
                  setOtp('');
              }}
              className="w-full text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 mt-2"
            >
              Change Email
            </button>
          </form>
        )}
      </div>
      
      <div className="text-center mt-6">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Your identity is encrypted and kept anonymous. 
          <br/>Teachers will never know who rated them.
        </p>
      </div>
    </div>
  );
};