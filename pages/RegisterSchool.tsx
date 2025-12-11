import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { SchoolContext } from '../App';
import { School as SchoolIcon, MapPin, User, Lock, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';

export const RegisterSchool: React.FC = () => {
  const navigate = useNavigate();
  const { setSchool } = useContext(SchoolContext);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    region: '',
    adminUsername: '',
    adminPassword: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.adminPassword !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const newSchool = await api.registerSchool(
        { 
          name: formData.name, 
          region: formData.region, 
          subscriptionActive: true 
        },
        { 
          username: formData.adminUsername, 
          password: formData.adminPassword 
        }
      );
      
      setSchool(newSchool);
      setStep(2); // Success state
    } catch (error) {
      console.error(error);
      alert("Failed to register school.");
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 text-center">
           <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8" />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Registration Successful!</h2>
           <p className="text-slate-600 dark:text-slate-300 mb-8">
             {formData.name} has been added to NT-CYBER. You can now access the administration dashboard.
           </p>
           <button 
             onClick={() => navigate('/login-admin')}
             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-blue-500/30"
           >
             Proceed to Admin Login
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
           <h1 className="text-3xl font-bold mb-2">Register Your School</h1>
           <p className="text-blue-100">Join the NT-CYBER network and elevate education quality.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* School Info Section */}
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
              <SchoolIcon className="w-4 h-4" /> School Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="col-span-2">
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">School Name</label>
                 <input 
                   required
                   className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                   placeholder="e.g. Bole Secondary School"
                   value={formData.name}
                   onChange={e => setFormData({...formData, name: e.target.value})}
                 />
               </div>
               <div className="col-span-2">
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Region / City</label>
                 <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                    <input 
                      required
                      className="w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder="e.g. Addis Ababa"
                      value={formData.region}
                      onChange={e => setFormData({...formData, region: e.target.value})}
                    />
                 </div>
               </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> Administrator Account
             </h3>
             <div className="space-y-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Admin Username</label>
                   <input 
                     required
                     className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                     placeholder="Create a username"
                     value={formData.adminUsername}
                     onChange={e => setFormData({...formData, adminUsername: e.target.value})}
                   />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                     <div className="relative">
                       <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                       <input 
                         required
                         type="password"
                         className="w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                         placeholder="••••••••"
                         value={formData.adminPassword}
                         onChange={e => setFormData({...formData, adminPassword: e.target.value})}
                       />
                     </div>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
                     <div className="relative">
                       <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                       <input 
                         required
                         type="password"
                         className="w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                         placeholder="••••••••"
                         value={formData.confirmPassword}
                         onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                       />
                     </div>
                   </div>
                </div>
             </div>
          </div>

          <button 
             type="submit" 
             disabled={loading}
             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
          >
             {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Register School'}
          </button>
        </form>
      </div>
    </div>
  );
};