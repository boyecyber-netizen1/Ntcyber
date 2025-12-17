import React, { useEffect, useState, useContext } from 'react';
import { SchoolContext, ThemeContext } from '../../App';
import { api } from '../../services/api';
import { Teacher, UserRole } from '../../types';
import { generateTeacherInsights } from '../../services/geminiService';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { BrainCircuit, TrendingUp, Users, Plus, Upload, CreditCard, Settings, ChevronRight, FileText, Download, FileSpreadsheet, Briefcase, UserPlus, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const { isDarkMode } = useContext(ThemeContext);
  const [analytics, setAnalytics] = useState<any>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  
  // Director Modal State
  const [isDirectorModalOpen, setIsDirectorModalOpen] = useState(false);
  const [directorForm, setDirectorForm] = useState({ name: '', username: '', password: '' });
  const [directorCreated, setDirectorCreated] = useState(false);

  useEffect(() => {
    if (school) {
      api.getSchoolAnalytics(school.id).then(setAnalytics);
      api.getTeachers(school.id).then(setTeachers);
    }
  }, [school]);

  const handleGenerateAiReport = async () => {
    if (!analytics) return;
    setLoadingAi(true);
    const insight = await generateTeacherInsights(analytics);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  const handleCreateDirector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (school) {
        await api.createStaffUser({
            name: directorForm.name,
            username: directorForm.username,
            password: directorForm.password || 'password123',
            role: UserRole.DIRECTOR,
            schoolId: school.id
        });
        setDirectorCreated(true);
        setTimeout(() => {
            setIsDirectorModalOpen(false);
            setDirectorCreated(false);
            setDirectorForm({ name: '', username: '', password: '' });
        }, 2000);
    }
  };

  const handleExport = () => {
      if (!teachers.length) {
          alert("No data to export.");
          return;
      }

      // 1. Define CSV Headers
      const headers = ['Teacher Name', 'Subjects', 'Grades', 'Experience (Yrs)', 'Average Rating', 'Total Ratings', 'Status'];

      // 2. Map teacher data to rows
      const rows = teachers.map(t => [
          `"${t.name}"`,
          `"${t.subjects.join('; ')}"`,
          `"${t.grades.join('; ')}"`,
          t.experienceYears,
          t.averageRating,
          t.totalRatings,
          t.isActive ? 'Active' : 'Disabled'
      ]);

      // 3. Combine headers and rows
      const csvContent = [
          headers.join(','),
          ...rows.map(r => r.join(','))
      ].join('\n');

      // 4. Create Blob and Download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Teacher_Performance_Report_${school?.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  if (!school || !analytics) return <div className="p-8 flex items-center justify-center h-96 text-slate-400">Loading Dashboard...</div>;

  const activeTeachersCount = teachers.filter(t => t.isActive).length;
  const inactiveTeachersCount = teachers.length - activeTeachersCount;

  return (
    <div className="space-y-8 pb-12 transition-colors duration-200">
      {/* 1. Header & Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
           <p className="text-slate-500 dark:text-slate-400">Operational overview and analytics for {school.name}</p>
        </div>
        <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
        >
            <FileSpreadsheet className="w-5 h-5" /> 
            <span>Export Reports</span>
        </button>
      </div>

      {/* KPI Stats (Dashboard Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Teachers</h3>
                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg"><Users className="w-5 h-5 text-blue-500 dark:text-blue-400" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{teachers.length}</p>
            <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-md font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    {activeTeachersCount} Active
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 px-2 py-1 rounded-md font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                    {inactiveTeachersCount} Inactive
                </div>
            </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Ratings</h3>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg"><TrendingUp className="w-5 h-5 text-emerald-500 dark:text-emerald-400" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">1,204</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">↑ 12% vs last term</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Avg Score</h3>
                <div className="p-2 bg-amber-50 dark:bg-amber-900/30 rounded-lg"><div className="text-amber-500 dark:text-amber-400 font-bold">★</div></div>
            </div>
             <p className="text-3xl font-bold text-slate-900 dark:text-white">4.2</p>
             <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Out of 5.0 scale</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Pending Issues</h3>
                <div className="p-2 bg-red-50 dark:bg-red-900/30 rounded-lg"><Settings className="w-5 h-5 text-red-500 dark:text-red-400" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">3</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Requires attention</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. Manage Teachers Section */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col transition-colors">
                <div className="mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Teacher Management</h3>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow">
                    Add new faculty, edit profiles, update CVs, or manage consent settings.
                </p>
                
                <div className="space-y-3">
                    <Link to="/admin/teachers" className="w-full flex items-center justify-between px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                        View All Teachers <ChevronRight className="w-4 h-4" />
                    </Link>
                    <Link to="/admin/teachers" className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">
                        <Plus className="w-4 h-4" /> Add New Teacher
                    </Link>
                </div>
            </div>

            {/* School Governance / Add Director */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="font-bold text-slate-900 dark:text-white">School Governance</h3>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    Appoint a School Director to oversee analytics and reporting.
                </p>
                <button 
                    onClick={() => setIsDirectorModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                >
                    <UserPlus className="w-4 h-4" /> Add Director Account
                </button>
            </div>

            {/* 4. Subscription Settings Section */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h3 className="font-bold text-slate-900 dark:text-white">Subscription</h3>
                </div>
                <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-900/50 mb-4">
                    <p className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wide">Status</p>
                    <p className="text-lg font-bold text-purple-900 dark:text-purple-100 flex items-center gap-2">
                         Active Premium <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    </p>
                </div>
                <Link to="/admin/subscription" className="text-sm text-slate-500 hover:text-purple-600 underline">Manage Billing & Invoices</Link>
            </div>
        </div>

        {/* 3. Analytics & AI Section (Center/Right) */}
        <div className="lg:col-span-2 space-y-6">
            {/* AI Insights Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-xl p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <BrainCircuit className="w-64 h-64 transform translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <BrainCircuit className="w-6 h-6 text-white" />
                        </div>
                        <h2 className="text-xl font-bold">AI Performance Consultant</h2>
                    </div>
                    
                    {!aiInsight ? (
                        <div>
                            <p className="text-blue-100 mb-6 max-w-lg">
                                Use our Gemini-powered AI to analyze your school's data, identify teaching gaps, and generate actionable improvement plans in seconds.
                            </p>
                            <button 
                                onClick={handleGenerateAiReport}
                                disabled={loadingAi}
                                className="px-6 py-3 bg-white text-blue-700 rounded-lg font-bold hover:bg-blue-50 transition-colors shadow-lg disabled:opacity-70 flex items-center gap-2"
                            >
                                {loadingAi ? "Analyzing Data..." : "Generate AI Insights"}
                            </button>
                        </div>
                    ) : (
                        <div className="animate-in fade-in duration-700">
                             <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
                                 <h3 className="font-bold text-lg mb-2 border-b border-white/20 pb-2">Strategic Recommendations</h3>
                                 <div className="prose prose-invert prose-sm max-w-none">
                                     <div dangerouslySetInnerHTML={{ __html: aiInsight.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                                 </div>
                             </div>
                             <button onClick={() => setAiInsight(null)} className="mt-4 text-sm text-blue-200 hover:text-white">Clear Report</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                     <h3 className="font-bold text-slate-900 dark:text-white mb-4">Teaching Quality (Radar)</h3>
                     <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={analytics.chartData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                                <Radar name="School Avg" dataKey="SchoolAvg" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                                <Radar name="Teacher Avg" dataKey="Teacher" stroke="#2563eb" fill="#2563eb" fillOpacity={0.3} />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            </RadarChart>
                        </ResponsiveContainer>
                     </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                     <h3 className="font-bold text-slate-900 dark:text-white mb-4">Department Comparison</h3>
                     <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                             <BarChart data={analytics.chartData} layout="vertical" margin={{ left: 20 }}>
                                 <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                 <XAxis type="number" domain={[0, 5]} hide />
                                 <YAxis dataKey="subject" type="category" width={80} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                 <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                 <Bar dataKey="Teacher" name="Score" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                             </BarChart>
                         </ResponsiveContainer>
                     </div>
                </div>
            </div>
        </div>
      </div>

      {/* Add Director Modal */}
      {isDirectorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Appoint School Director</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Create credentials for the school director.</p>

              {directorCreated ? (
                  <div className="flex flex-col items-center justify-center py-6 text-green-600 dark:text-green-400 animate-in zoom-in">
                      <CheckCircle className="w-12 h-12 mb-2" />
                      <p className="font-bold">Account Created!</p>
                  </div>
              ) : (
                  <form onSubmit={handleCreateDirector} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Director Name</label>
                          <input 
                              required
                              className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                              placeholder="e.g. Ato Kebede"
                              value={directorForm.name}
                              onChange={e => setDirectorForm({...directorForm, name: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                          <input 
                              required
                              className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                              placeholder="director_username"
                              value={directorForm.username}
                              onChange={e => setDirectorForm({...directorForm, username: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                          <input 
                              type="password"
                              required
                              className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                              placeholder="Set password"
                              value={directorForm.password}
                              onChange={e => setDirectorForm({...directorForm, password: e.target.value})}
                          />
                      </div>

                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setIsDirectorModalOpen(false)} className="flex-1 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors">Cancel</button>
                          <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-medium transition-colors shadow-sm">Create Account</button>
                      </div>
                  </form>
              )}
           </div>
        </div>
      )}
    </div>
  );
};