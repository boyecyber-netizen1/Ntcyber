import React, { useEffect, useState, useContext } from 'react';
import { api } from '../services/api';
import { School } from '../types';
import { SchoolContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, PlusCircle, Sparkles, GraduationCap, Cpu, Network, Radio, X } from 'lucide-react';

export const Landing: React.FC = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const { setSchool } = useContext(SchoolContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  // High-quality school themed images
  const slides = [
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop", // University/School Hall
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2070&auto=format&fit=crop", // Classroom
    "https://images.unsplash.com/photo-1427504494785-3a9ca2801551?q=80&w=2070&auto=format&fit=crop", // Students
  ];

  const styles = `
    @keyframes kenburns {
      0% { opacity: 0; transform: scale(1); }
      5% { opacity: 1; }
      33% { opacity: 1; }
      40% { opacity: 0; transform: scale(1.15); }
      100% { opacity: 0; transform: scale(1.15); }
    }
    
    .animate-slide {
      animation: kenburns 18s ease-in-out infinite;
    }

    @keyframes scan {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(400%); }
    }
    .animate-scan {
        animation: scan 2.5s linear infinite;
    }
    
    .delay-0 { animation-delay: 0s; }
    .delay-6 { animation-delay: 6s; }
    .delay-12 { animation-delay: 12s; }
    
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
        animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        opacity: 0;
    }
    .delay-100 { animation-delay: 0.1s; }
    .delay-200 { animation-delay: 0.2s; }
    .delay-300 { animation-delay: 0.3s; }

    /* Custom scrollbar for the school list */
    .custom-scrollbar::-webkit-scrollbar {
        width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.05);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.4);
    }
  `;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden px-4 py-12">
      <style>{styles}</style>
      
      {/* Cinematic Background Slideshow */}
      <div className="absolute inset-0 -z-50 overflow-hidden bg-slate-900">
         {slides.map((src, index) => (
             <div 
                key={index}
                className={`absolute inset-0 bg-cover bg-center animate-slide delay-${index * 6}`}
                style={{ backgroundImage: `url(${src})` }}
             />
         ))}
         
         {/* Overlays for readability */}
         <div className="absolute inset-0 bg-slate-900/60" />
         <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-900/30" />
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      </div>

      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center z-10">
        
        {/* Text Section */}
        <div className="text-center lg:text-left order-2 lg:order-1 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in-up border border-white/10 backdrop-blur-md shadow-lg">
              <Cpu className="w-3 h-3" /> Next-Gen School Analytics
           </div>
           
           <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-[1.1] tracking-tight animate-fade-in-up delay-100 drop-shadow-2xl">
             እልባት The Future of <br className="hidden lg:block"/>
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 filter drop-shadow-lg">Education Quality</span>
           </h1>
           
           <p className="text-lg md:text-xl text-slate-200 mb-10 max-w-xl mx-auto lg:mx-0 animate-fade-in-up delay-200 leading-relaxed font-light drop-shadow-md">
             Empower your school with <strong>NT-CYBER's</strong> secure, anonymous teacher evaluation system and AI-driven insights. Join the digital revolution in Ethiopian education.
           </p>
           
           <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in-up delay-300">
               <button 
                  onClick={handleDemo}
                  className="group relative px-8 py-4 bg-blue-600 text-white rounded-xl font-bold shadow-xl hover:bg-blue-700 hover:shadow-blue-500/30 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
               >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative flex items-center gap-2">
                     <Sparkles className="w-4 h-4" /> View Live Demo
                  </span>
               </button>
               <button 
                   onClick={() => navigate('/register-school')}
                   className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-xl font-bold shadow-sm hover:bg-white/20 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
               >
                   <PlusCircle className="w-5 h-5 text-blue-300" /> Register School
               </button>
           </div>
           
           <div className="mt-10 animate-fade-in-up delay-300">
               <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login-admin');}} className="text-sm font-medium text-slate-300 hover:text-white transition-colors group flex items-center justify-center lg:justify-start gap-1">
                  School Staff Login <span className="underline decoration-slate-400 underline-offset-4 group-hover:decoration-white">click here</span>
                  <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
               </a>
           </div>
        </div>

        {/* Futuristic School Selection Module */}
        <div className="w-full max-w-md mx-auto lg:ml-auto order-1 lg:order-2 animate-fade-in-up delay-200 relative h-[450px] flex items-center justify-center perspective-1000">
            {!isMenuOpen ? (
                 <button 
                    onClick={() => setIsMenuOpen(true)}
                    className="group relative w-full aspect-video bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-3xl flex flex-col items-center justify-center overflow-hidden hover:bg-slate-900/60 transition-all duration-500 shadow-2xl hover:shadow-blue-500/20 hover:border-blue-500/30"
                 >
                    {/* Glowing Background */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-xl" />
                    
                    {/* Animated Icon */}
                    <div className="relative z-10 p-5 bg-slate-950/50 rounded-full border border-white/10 mb-4 group-hover:scale-110 group-hover:border-blue-500/50 transition-all duration-500 shadow-inner shadow-blue-500/10">
                        <Radio className="w-10 h-10 text-blue-400 group-hover:text-blue-300 transition-colors" />
                        <div className="absolute inset-0 rounded-full border border-blue-400/30 animate-ping opacity-20" />
                    </div>
                    
                    {/* Text */}
                    <h2 className="relative z-10 text-2xl font-bold text-white tracking-widest group-hover:text-blue-200 transition-colors">እልባት LOGIN</h2>
                    <p className="relative z-10 text-[10px] text-blue-300/60 mt-2 tracking-[0.3em] uppercase group-hover:text-blue-300 transition-colors">Access Institution Portal</p>
                    
                    {/* Scan Line Effect */}
                    <div className="absolute inset-0 w-full h-[30%] bg-gradient-to-b from-transparent via-blue-500/10 to-transparent blur-md -translate-y-full group-hover:animate-scan pointer-events-none" />
                 </button>
            ) : (
                <div className="w-full h-full bg-slate-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-blue-900/20 border border-white/10 overflow-hidden flex flex-col transform transition-all duration-500 ring-1 ring-white/5 animate-in fade-in zoom-in-95 slide-in-from-bottom-8">
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 bg-gradient-to-r from-blue-900/30 to-slate-900/30 relative overflow-hidden shrink-0">
                        <div className="absolute top-0 right-0 p-2 opacity-10">
                            <Network className="w-32 h-32 text-blue-500 transform rotate-12 translate-x-8 -translate-y-8" />
                        </div>
                        <div className="flex justify-between items-start relative z-10">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                    <div className="p-2 bg-blue-500/20 rounded-lg text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-blue-400/30">
                                    <Network className="w-5 h-5" />
                                    </div>
                                    Select School
                                </h2>
                                <p className="text-sm text-slate-400 mt-2 ml-1">Choose your institution to continue</p>
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
                                className="p-2 -mr-2 -mt-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    
                    {/* List */}
                    <div className="p-3 overflow-y-auto space-y-2 custom-scrollbar relative flex-1">
                         {/* High-tech grid background overlay */}
                         <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

                        {schools.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mb-3"></div>
                                <span className="text-sm font-mono">Scanning network...</span>
                            </div>
                        ) : (
                            schools.filter(s => s.id !== 'sch_demo').map((school, index) => (
                                <button
                                key={school.id}
                                onClick={() => handleSelectSchool(school)}
                                className="w-full p-4 flex items-center justify-between bg-white/5 hover:bg-blue-600/20 rounded-2xl transition-all group text-left border border-white/5 hover:border-blue-400/40 shadow-sm hover:shadow-[0_0_20px_rgba(37,99,235,0.1)] backdrop-blur-sm relative overflow-hidden"
                                style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    {/* Hover sweep effect */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/5 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700 ease-in-out" />
                                    
                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-700 flex items-center justify-center text-slate-300 group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white transition-all duration-300 shadow-inner group-hover:shadow-lg border border-white/10 group-hover:border-transparent">
                                            <GraduationCap className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-white group-hover:text-blue-100 transition-colors text-base tracking-tight">{school.name}</p>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wide group-hover:text-blue-200">{school.region}</p>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 group-hover:bg-blue-500/20 border border-white/5 group-hover:border-blue-400/30 transition-all relative z-10 group-hover:translate-x-1 duration-300">
                                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                    
                    {/* Footer */}
                     <div className="p-4 bg-slate-950/30 text-center border-t border-white/5 backdrop-blur-md shrink-0">
                        <p className="text-xs text-slate-500">
                            Don't see your school? <button onClick={() => navigate('/register-school')} className="text-blue-400 font-semibold hover:underline hover:text-blue-300 transition-colors">Register it now</button>
                        </p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};