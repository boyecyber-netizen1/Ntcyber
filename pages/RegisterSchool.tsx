import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { SchoolContext } from '../App';
import { School as SchoolIcon, MapPin, User, Lock, CheckCircle, Loader2, ArrowLeft, CreditCard, Shield, Phone, Globe, Check, Mail } from 'lucide-react';

export const RegisterSchool: React.FC = () => {
  const navigate = useNavigate();
  const { setSchool } = useContext(SchoolContext);
  
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1); // 1: Info, 2: Email Verify, 3: Plan, 4: Payment, 5: Success
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    region: '',
    email: '',
    adminUsername: '',
    adminPassword: '',
    confirmPassword: ''
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'premium'>('free');
  const [paymentMethod, setPaymentMethod] = useState<'telebirr' | 'abyssinia'>('telebirr');
  const [paymentDetails, setPaymentDetails] = useState('');

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.adminPassword !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    
    setLoading(true);
    try {
        // Send OTP to the provided email
        await api.requestOtp(formData.email, 'registration');
        setLoading(false);
        setStep(2);
    } catch (e) {
        setLoading(false);
        alert("Failed to send verification code.");
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      // Simulate verification delay
      setTimeout(() => {
          setLoading(false);
          if (verificationCode === '123456') {
              setStep(3);
          } else {
              alert("Invalid verification code. Please try 123456.");
          }
      }, 1000);
  };

  const handlePlanSelect = (plan: 'free' | 'premium') => {
      setSelectedPlan(plan);
      if (plan === 'free') {
          completeRegistration(plan);
      } else {
          setStep(4);
      }
  };

  const completeRegistration = async (plan: 'free' | 'premium') => {
    setLoading(true);
    try {
      const newSchool = await api.registerSchool(
        { 
          name: formData.name, 
          region: formData.region, 
          subscriptionActive: true,
          plan: plan
        },
        { 
          username: formData.adminUsername, 
          password: formData.adminPassword,
          email: formData.email 
        }
      );
      
      setSchool(newSchool);
      setStep(5); // Success state
    } catch (error) {
      console.error(error);
      alert("Failed to register school.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      // Simulate verification
      await completeRegistration('premium');
  };

  if (step === 5) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 text-center animate-enter">
           <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8" />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Registration Successful!</h2>
           <p className="text-slate-600 dark:text-slate-300 mb-8">
             {formData.name} has been registered on the <strong>{selectedPlan === 'free' ? 'Basic' : 'Premium'}</strong> plan.
             {selectedPlan === 'premium' && <span className="block mt-2 text-xs text-green-600">Payment Verified ✓</span>}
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
    <div className="max-w-3xl mx-auto py-12 px-4">
      <button 
        onClick={() => {
            if (step > 1) setStep(prev => (prev - 1) as any);
            else navigate(-1);
        }} 
        className="flex items-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      {/* Progress Bar */}
      <div className="flex justify-between items-center mb-8 px-4">
          <div className={`flex flex-col items-center ${step >= 1 ? 'text-blue-600' : 'text-slate-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>1</div>
              <span className="text-xs">Info</span>
          </div>
          <div className={`flex-1 h-0.5 mx-2 ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />
          <div className={`flex flex-col items-center ${step >= 2 ? 'text-blue-600' : 'text-slate-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>2</div>
              <span className="text-xs">Verify</span>
          </div>
          <div className={`flex-1 h-0.5 mx-2 ${step >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`} />
          <div className={`flex flex-col items-center ${step >= 3 ? 'text-blue-600' : 'text-slate-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>3</div>
              <span className="text-xs">Plan</span>
          </div>
          <div className={`flex-1 h-0.5 mx-2 ${step >= 4 ? 'bg-blue-600' : 'bg-slate-200'}`} />
          <div className={`flex flex-col items-center ${step >= 4 ? 'text-blue-600' : 'text-slate-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 ${step >= 4 ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>4</div>
              <span className="text-xs">Payment</span>
          </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden min-h-[500px] flex flex-col">
        {step === 1 && (
            <div className="animate-in slide-in-from-right fade-in duration-300">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
                    <h1 className="text-3xl font-bold mb-2">School Details</h1>
                    <p className="text-blue-100">Join the NT-CYBER network.</p>
                </div>
                
                <form onSubmit={handleInfoSubmit} className="p-8 space-y-8">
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
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Admin Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                                    <input 
                                        required
                                        type="email"
                                        className="w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        placeholder="admin@school.edu.et"
                                        value={formData.email}
                                        onChange={e => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                            </div>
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
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
                    >
                         {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Next: Verify Email'}
                    </button>
                </form>
            </div>
        )}

        {step === 2 && (
             <div className="p-8 animate-in slide-in-from-right fade-in duration-300 flex flex-col h-full justify-center">
                 <div className="text-center mb-8">
                     <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-slow">
                        <Mail className="w-8 h-8" />
                     </div>
                     <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Verify Your Email</h2>
                     <p className="text-slate-500 dark:text-slate-400 mt-2">
                        We've sent a 6-digit code to <strong>{formData.email}</strong>.
                     </p>
                 </div>

                 <form onSubmit={handleVerifyEmail} className="max-w-xs mx-auto w-full space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 text-center">Verification Code</label>
                        <input 
                            required
                            type="text"
                            maxLength={6}
                            className="w-full p-4 text-center text-2xl tracking-[0.5em] font-bold border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            placeholder="000000"
                            value={verificationCode}
                            onChange={e => setVerificationCode(e.target.value)}
                        />
                        <p className="text-xs text-center text-slate-400 mt-2">Use code <strong>123456</strong> for demo</p>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                         {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Verify & Continue'}
                    </button>
                 </form>
             </div>
        )}

        {step === 3 && (
             <div className="p-8 animate-in slide-in-from-right fade-in duration-300 flex flex-col h-full">
                 <div className="text-center mb-8">
                     <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Choose Your Plan</h2>
                     <p className="text-slate-500 dark:text-slate-400">Select the package that fits your school's needs.</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                     {/* Free Plan */}
                     <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:border-blue-300 transition-all cursor-pointer relative group bg-slate-50 dark:bg-slate-800/50">
                         <h3 className="text-xl font-bold text-slate-900 dark:text-white">Free Plan</h3>
                         <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">0 <span className="text-sm text-slate-500 font-normal">ETB / Year</span></div>
                         <p className="text-sm text-slate-500 mt-4 mb-6">Basic analytics for small schools.</p>
                         
                         <ul className="space-y-3 mb-8">
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-green-500" /> Max 10 Teachers</li>
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-green-500" /> Basic Teacher Ratings</li>
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-green-500" /> Admin Dashboard</li>
                         </ul>

                         <button 
                            onClick={() => handlePlanSelect('free')}
                            disabled={loading}
                            className="w-full py-3 rounded-xl border border-blue-600 text-blue-600 font-bold hover:bg-blue-50 transition-colors"
                         >
                             {loading ? <Loader2 className="animate-spin w-5 h-5 mx-auto" /> : 'Select Free'}
                         </button>
                     </div>

                     {/* Premium Plan */}
                     <div className="border-2 border-blue-600 rounded-2xl p-6 relative bg-white dark:bg-slate-800 shadow-xl">
                         <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">RECOMMENDED</div>
                         <h3 className="text-xl font-bold text-slate-900 dark:text-white">Premium Plan</h3>
                         <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">4,000 <span className="text-sm text-slate-500 font-normal">ETB / Year</span></div>
                         <p className="text-sm text-slate-500 mt-4 mb-6">Full features for growing institutions.</p>
                         
                         <ul className="space-y-3 mb-8">
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-blue-500" /> Unlimited Teachers</li>
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-blue-500" /> AI-Powered Analytics</li>
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-blue-500" /> Teacher-Student Result Portal</li>
                             <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Check className="w-4 h-4 text-blue-500" /> Priority Support</li>
                         </ul>

                         <button 
                            onClick={() => handlePlanSelect('premium')}
                            className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all"
                         >
                             Select Premium
                         </button>
                     </div>
                 </div>
             </div>
        )}

        {step === 4 && (
            <div className="p-8 animate-in slide-in-from-right fade-in duration-300">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Secure Payment</h2>
                    <p className="text-slate-500 dark:text-slate-400">Complete your registration of 4,000 ETB.</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <button 
                        onClick={() => setPaymentMethod('telebirr')}
                        className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'telebirr' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50'}`}
                    >
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl">T</div>
                        <span className="font-bold text-slate-700 dark:text-slate-300">Telebirr</span>
                    </button>
                    <button 
                        onClick={() => setPaymentMethod('abyssinia')}
                        className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'abyssinia' ? 'border-amber-700 bg-amber-50 dark:bg-amber-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50'}`}
                    >
                        <div className="w-12 h-12 bg-amber-800 rounded-full flex items-center justify-center text-white font-bold text-xl">A</div>
                        <span className="font-bold text-slate-700 dark:text-slate-300">Abyssinia Bank</span>
                    </button>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                    <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Instructions:</p>
                        {paymentMethod === 'telebirr' ? (
                            <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">
                                1. Open Telebirr App.<br/>
                                2. Transfer <strong>4,000 ETB</strong> to Number: <strong>0906703247</strong>.<br/>
                                3. Enter the Transaction ID/Phone Number below.
                            </p>
                        ) : (
                            <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">
                                1. Transfer <strong>4,000 ETB</strong> to Account: <strong>238326591</strong> (Bank of Abyssinia).<br/>
                                2. Enter the Transaction Reference/Account Name below.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {paymentMethod === 'telebirr' ? 'Transaction ID / Phone' : 'Transaction Reference'}
                        </label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                            <input 
                                required
                                className="w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                placeholder={paymentMethod === 'telebirr' ? "e.g. 8HK29..." : "e.g. Ref 0933..."}
                                value={paymentDetails}
                                onChange={e => setPaymentDetails(e.target.value)}
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading || !paymentDetails}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Verify & Pay 4,000 ETB'}
                    </button>
                </form>
            </div>
        )}
      </div>
    </div>
  );
};