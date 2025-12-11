import React, { useEffect, useState, useContext } from 'react';
import { api } from '../services/api';
import { School } from '../types';
import { SchoolContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { School as SchoolIcon, ChevronRight, PlusCircle, Sparkles, GraduationCap } from 'lucide-react';

export const Landing: React.FC = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const { setSchool } = useContext(SchoolContext);
  const navigate = useNavigate();

  useEffect(() => {
    api.getSchools().then(setSchools);
  }, []);

  const handleSelectSchool = (school: School) => {
    setSchool(school);
    navigate('/login-student');
  };

  const handleDemo = () => {
     api.getSchoolById('sch_demo').then(s => {
         if(s) {
             setSchool(s);
             navigate('/admin/dashboard'); // Direct to dashboard for demo
         }
     })
  };

  const styles = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fade-in-up {
        animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        opacity: 0;
    }
    .delay-100 { animation-delay: 0.1s; }
    .delay-200 { animation-delay: 0.2s; }
    .delay-300 { animation-delay: 0.3s; }
    
    @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-20px); }
    }
    .animate-float {
        animation: float 6s ease-in-out infinite;
    }
    .animate-float-delayed {
        animation: float 8s ease-in-out infinite reverse;
    }
  `;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden px-4 py-12">
      <style>{styles}</style>
      
      {/* Background Video & Overlay */}
      <div className="absolute inset-0 -z-50 overflow-hidden">
         {/* Video Layer */}
         <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-60 dark:opacity-40"
            poster="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2940&auto=format&fit=crop"
         >
             <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-blue-lines-996-large.mp4" type="video/mp4" />
         </video>
         
         {/* Gradient Overlay to ensure text readability */}
         <div className="absolute inset-0 bg-gradient-to-b from-slate-50/90 via-slate-50/80 to-slate-50/90 dark:from-slate-950/90 dark:via-slate-950/80 dark:to-slate-950/90" />
      </div>

      {/* Decorative Blur Elements (Subtle on top of video) */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[35rem] h-[35rem] bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-[80px] animate-float opacity-50" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-indigo-400/10 dark:bg-indigo-600/10 rounded-full blur-[80px] animate-float-delayed opacity-50" />
      </div>

      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center z-10">
        
        {/* Text Section */}
        <div className="text-center lg:text-left order-2 lg:order-1 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in-up border border-blue-100 dark:border-blue-800 shadow-sm backdrop-blur-md">
              <Sparkles className="w-3 h-3" /> Educational Excellence
           </div>
           
           <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-[1.1] tracking-tight animate-fade-in-up delay-100 drop-shadow-sm">
             Elevate Education <br className="hidden lg:block"/>
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Quality</span>
           </h1>
           
           <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-xl mx-auto lg:mx-0 animate-fade-in-up delay-200 leading-relaxed font-light">
             NT-CYBER empowers Ethiopian secondary schools with secure, anonymized teacher ratings and AI-driven performance analytics.
           </p>
           
           <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in-up delay-300">
               <button 
                  onClick={handleDemo}
                  className="group relative px-8 py-4 bg-blue-600 text-white rounded-xl font-bold shadow-xl hover:bg-blue-700 hover:shadow-blue-500/30 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
               >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative flex items-center gap-2">View Live Demo</span>
               </button>
               <button 
                   onClick={() => navigate('/register-school')}
                   className="px-8 py-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold shadow-sm hover:bg-white dark:hover:bg-slate-700 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
               >
                   <PlusCircle className="w-5 h-5 text-blue-500" /> Register School
               </button>
           </div>
           
           <div className="mt-10 animate-fade-in-up delay-300">
               <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login-admin');}} className="text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors group flex items-center justify-center lg:justify-start gap-1">
                  School Administrator? <span className="underline decoration-slate-300 underline-offset-4 group-hover:decoration-blue-400">Login here</span>
                  <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
               </a>
           </div>
        </div>

        {/* School Selection Card */}
        <div className="w-full max-w-md mx-auto lg:ml-auto order-1 lg:order-2 animate-fade-in-up delay-200">
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-900/10 dark:shadow-slate-900/50 border border-white/50 dark:border-slate-700 overflow-hidden transform transition-all hover:scale-[1.02] duration-500 ring-1 ring-slate-100 dark:ring-slate-800">
                <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-slate-50/80 to-white/50 dark:from-slate-800 dark:to-slate-800/50">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                           <SchoolIcon className="w-6 h-6" />
                        </div>
                        Select Your School
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 pl-[3.25rem]">Choose your institution to continue</p>
                </div>
                
                <div className="p-3 max-h-[400px] overflow-y-auto space-y-2 custom-scrollbar">
                    {schools.filter(s => s.id !== 'sch_demo').map((school, index) => (
                        <button
                          key={school.id}
                          onClick={() => handleSelectSchool(school)}
                          className="w-full p-4 flex items-center justify-between bg-white dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-2xl transition-all group text-left border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-800 shadow-sm hover:shadow-md"
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-inner">
                                    <GraduationCap className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors text-lg">{school.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">{school.region}</p>
                                </div>
                            </div>
                            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                                <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                            </div>
                        </button>
                    ))}
                    
                    {schools.length === 0 && (
                        <div className="p-12 text-center">
                            <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="text-sm text-slate-400 font-medium">Locating nearby schools...</p>
                        </div>
                    )}
                </div>
                
                {schools.length > 0 && (
                    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 text-center border-t border-slate-100 dark:border-slate-700">
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            Don't see your school? <button onClick={() => navigate('/register-school')} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Register it now</button>
                        </p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};