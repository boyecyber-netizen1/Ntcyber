import React, { useContext, useEffect, useState } from 'react';
import { AuthContext, SchoolContext } from '../../App';
import { api } from '../../services/api';
import { BookOpen, UserCheck, Send, CheckCircle, Loader2, MessageSquare, Shield, User, Inbox, Quote } from 'lucide-react';
import { GradeLevel, StreamType, ParentMessage } from '../../types';

export const TeacherDashboard: React.FC = () => {
  const { authState } = useContext(AuthContext);
  const { school } = useContext(SchoolContext);
  
  const [students, setStudents] = useState<any[]>([]);
  const [parentMessages, setParentMessages] = useState<ParentMessage[]>([]);
  const [studentComments, setStudentComments] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [selectedStudent, setSelectedStudent] = useState('');
  const [subject, setSubject] = useState('');
  const [score, setScore] = useState<number | ''>('');

  useEffect(() => {
      if (school && authState.user) {
          const fetchDashboardData = async () => {
              const studentList = await api.getStudentsForTeacher(school.id);
              // Assuming authState.user.id is the teacher ID (e.g., 't_001')
              const messages = await api.getTeacherMessages(authState.user!.id);
              const analytics = await api.getTeacherAnalytics(authState.user!.id);
              
              setStudents(studentList);
              setParentMessages(messages);
              setStudentComments(analytics.recentComments || []);
              setLoading(false);
          };
          fetchDashboardData();
      }
  }, [school, authState.user]);

  const handleSubmitResult = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStudent || !subject || score === '') return;

      setSubmitting(true);
      await api.postStudentResult(selectedStudent, subject, Number(score));
      setSubmitting(false);
      
      setSuccessMsg(`Result for ${subject} updated successfully!`);
      setScore(''); // Reset score for next entry
      setTimeout(() => setSuccessMsg(''), 3000);
  };

  if (!school) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-2xl text-white shadow-lg">
            <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
            <p className="text-indigo-100">Welcome, {authState.user?.name}. Publish student results and view feedback.</p>
        </div>
        
        {/* Privacy Policy Banner */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl p-4 flex items-start gap-4">
             <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-full text-amber-600 dark:text-amber-400 shrink-0">
                 <Shield className="w-6 h-6" />
             </div>
             <div>
                 <h3 className="font-bold text-amber-900 dark:text-amber-200">NT-CYBER Privacy Policy & Anonymity</h3>
                 <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                     To encourage honest feedback, all student ratings and comments are <strong>strictly anonymous</strong>. 
                     You will never see which student submitted a rating. Parent messages are private and visible only to you.
                     Respectful communication is monitored by the administration.
                 </p>
             </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Result Entry */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                        <Send className="w-5 h-5 text-indigo-600" />
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Publish Class Result</h2>
                    </div>

                    {successMsg && (
                        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg flex items-center gap-2 border border-green-200 animate-in fade-in slide-in-from-top-2">
                            <CheckCircle className="w-4 h-4" /> {successMsg}
                        </div>
                    )}

                    <form onSubmit={handleSubmitResult} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Student</label>
                            <select 
                                required
                                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={selectedStudent}
                                onChange={(e) => setSelectedStudent(e.target.value)}
                            >
                                <option value="">-- Choose Student --</option>
                                {students.map(s => (
                                    <option key={s.id} value={s.id}>{s.name} (Grade {s.grade}{s.section ? `-${s.section}` : ''})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                            <select 
                                required
                                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            >
                                <option value="">-- Choose Subject --</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Physics">Physics</option>
                                <option value="Chemistry">Chemistry</option>
                                <option value="Biology">Biology</option>
                                <option value="English">English</option>
                                <option value="Civics">Civics</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Score (0-100)</label>
                            <input 
                                required
                                type="number"
                                min="0"
                                max="100"
                                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                placeholder="e.g. 85"
                                value={score}
                                onChange={(e) => setScore(e.target.value === '' ? '' : Number(e.target.value))}
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={submitting || !selectedStudent}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {submitting ? <Loader2 className="animate-spin w-5 h-5" /> : 'Send Result'}
                        </button>
                    </form>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <UserCheck className="w-5 h-5 text-emerald-600" />
                        <h3 className="font-bold text-slate-900 dark:text-white">My Classes</h3>
                    </div>
                    <ul className="space-y-3">
                        <li className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                            <span className="text-sm font-medium dark:text-slate-300">Grade 11 Natural Science</span>
                            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">42 Students</span>
                        </li>
                        <li className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                            <span className="text-sm font-medium dark:text-slate-300">Grade 12 Natural Science</span>
                            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">38 Students</span>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Right Column: Feedback & Messages */}
            <div className="space-y-6">
                
                {/* Parent Inbox */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-[400px] flex flex-col">
                    <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-700 pb-4">
                         <div className="flex items-center gap-2">
                             <Inbox className="w-5 h-5 text-blue-600" />
                             <h2 className="text-xl font-bold text-slate-900 dark:text-white">Parent Messages</h2>
                         </div>
                         <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{parentMessages.length} New</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                        {parentMessages.length > 0 ? (
                            parentMessages.map(msg => (
                                <div key={msg.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-white">Parent of {msg.studentName || 'Student'}</p>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400">{msg.date}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700/50">
                                        "{msg.message}"
                                    </p>
                                    <div className="mt-2 text-right">
                                        <button className="text-xs text-blue-600 hover:underline">Mark as Read</button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <Inbox className="w-10 h-10 mb-2 opacity-50" />
                                <p className="text-sm">No new messages from parents.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Student Anonymous Feedback */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-[350px] flex flex-col">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-4">
                        <MessageSquare className="w-5 h-5 text-purple-600" />
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Feedback</h2>
                        <span className="ml-auto text-xs text-slate-400 flex items-center gap-1"><Shield className="w-3 h-3" /> Anonymous</span>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                        {studentComments.length > 0 ? (
                            studentComments.map((comment: any, idx) => (
                                <div key={idx} className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-900/50">
                                    <div className="flex gap-3">
                                        <Quote className="w-4 h-4 text-purple-400 shrink-0 mt-1" />
                                        <div>
                                            <p className="text-sm text-slate-700 dark:text-slate-300 italic">"{comment.text}"</p>
                                            <p className="text-xs text-purple-400 mt-2 font-medium">{comment.date}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <MessageSquare className="w-10 h-10 mb-2 opacity-50" />
                                <p className="text-sm">No feedback received yet.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};