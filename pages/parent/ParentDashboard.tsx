import React, { useEffect, useState, useContext } from 'react';
import { AuthContext, SchoolContext } from '../../App';
import { api } from '../../services/api';
import { StudentAnalytics, Teacher, GradeLevel, StreamType } from '../../types';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, Legend
} from 'recharts';
import { 
    TrendingUp, Award, UserCheck, BookOpen, AlertCircle, 
    ArrowUpRight, ArrowDownRight, Minus, Phone, Mail, MessageSquare, Send, CheckCircle, Loader2, User
} from 'lucide-react';

export const ParentDashboard: React.FC = () => {
    const { authState } = useContext(AuthContext);
    const { school } = useContext(SchoolContext);
    const [data, setData] = useState<StudentAnalytics | null>(null);
    const [loading, setLoading] = useState(true);

    // Parent Feedback State
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [message, setMessage] = useState('');
    const [sendingFeedback, setSendingFeedback] = useState(false);
    const [feedbackSent, setFeedbackSent] = useState(false);

    useEffect(() => {
        // In real app, authState.user.id would link to student(s) or be a parent ID linking to students.
        // For mock, we assume the parent manages the mock student 'std_123'
        const studentId = 'std_123'; 
        
        const fetchData = async () => {
             const analyticsData = await api.getStudentPerformance(studentId);
             setData(analyticsData);
             setLoading(false);

             if (school) {
                 // Try to get grade/stream from logged in user context (passed from StudentLogin)
                 // Fallback to defaults if missing
                 const user = authState.user as any;
                 const grade = user?.grade || GradeLevel.GRADE_11;
                 const stream = user?.stream || StreamType.NATURAL_SCIENCE;

                 let relevantTeachers = await api.getTeachers(
                     school.id, 
                     grade, 
                     stream
                 );

                 // If strict filtering yields no teachers, fetch all teachers for the school
                 if (relevantTeachers.length === 0) {
                     relevantTeachers = await api.getTeachers(school.id);
                 }
                 
                 setTeachers(relevantTeachers);
             }
        };

        fetchData();
    }, [school, authState.user]);

    const handleSendFeedback = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTeacher || !message.trim()) return;

        setSendingFeedback(true);
        try {
            await api.submitParentFeedback(
                authState.user?.id || 'parent_1',
                selectedTeacher,
                message
            );
            setFeedbackSent(true);
            setMessage('');
            setSelectedTeacher('');
            setTimeout(() => setFeedbackSent(false), 3000);
        } catch (error) {
            console.error(error);
        } finally {
            setSendingFeedback(false);
        }
    };

    const selectedTeacherDetails = teachers.find(t => t.id === selectedTeacher);

    if (loading) return <div className="p-10 text-center text-slate-500">Loading Child's Analytics...</div>;
    if (!data) return <div className="p-10 text-center text-slate-500">No data available.</div>;

    return (
        <div className="space-y-8 pb-12">
            <div className="bg-indigo-600 rounded-2xl p-8 text-white shadow-lg">
                <h1 className="text-3xl font-bold mb-2">Parent Portal</h1>
                <p className="text-indigo-100">Monitoring academic progress for {(authState.user as any)?.name || 'Student'}</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm">Cumulative GPA</h3>
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                            <BookOpen className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white relative z-10">{data.gpa.toFixed(2)}</div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm">Attendance</h3>
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                            <UserCheck className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white">{data.attendancePercentage}%</div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 relative z-10">
                        {data.attendancePercentage >= 90 ? 'Excellent Attendance' : 'Attendance Warning'}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm">Class Rank</h3>
                        <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                            <Award className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">#{data.classRank}</span>
                        <span className="text-sm text-slate-400 dark:text-slate-500">/ {data.totalStudents}</span>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* GPA Trend */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" /> Academic Progress
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.history}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="term" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                                <YAxis domain={[0, 4]} hide />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }} 
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="gpa" 
                                    stroke="#2563eb" 
                                    strokeWidth={3} 
                                    dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} 
                                    activeDot={{ r: 6 }} 
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Subject Detail List */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Subject Report Card</h3>
                    </div>
                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Grade</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4">Trend</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {data.subjects.map((subj, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{subj.subject}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm 
                                                ${subj.grade === 'A' ? 'bg-green-100 text-green-700' : 
                                                  subj.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                                                  subj.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                                                  'bg-red-100 text-red-700'
                                                }`}>
                                                {subj.grade}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">{subj.score}</td>
                                        <td className="px-6 py-4">
                                            {subj.trend === 'up' && <span className="flex items-center text-green-600 text-xs font-medium"><ArrowUpRight className="w-3 h-3 mr-1" /> Improving</span>}
                                            {subj.trend === 'down' && <span className="flex items-center text-red-500 text-xs font-medium"><ArrowDownRight className="w-3 h-3 mr-1" /> Declining</span>}
                                            {subj.trend === 'stable' && <span className="flex items-center text-slate-400 text-xs font-medium"><Minus className="w-3 h-3 mr-1" /> Stable</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Contact Teacher Form */}
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-6">
                        <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h3 className="font-bold text-slate-900 dark:text-white">Contact Teacher</h3>
                    </div>

                    {feedbackSent ? (
                        <div className="p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900/50 rounded-xl text-center text-green-800 dark:text-green-300 animate-in fade-in zoom-in">
                            <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-600 dark:text-green-400" />
                            <p className="font-bold">Message Sent Successfully!</p>
                            <p className="text-sm mt-1">The teacher will receive your message shortly.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSendFeedback} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Teacher</label>
                                <select 
                                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                    value={selectedTeacher}
                                    onChange={(e) => setSelectedTeacher(e.target.value)}
                                    required
                                >
                                    <option value="">-- Choose a Teacher --</option>
                                    {teachers.map(t => (
                                        <option key={t.id} value={t.id}>{t.name} - {t.subjects.join(', ')}</option>
                                    ))}
                                </select>
                            </div>
                            
                            {selectedTeacherDetails && (
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700 animate-in fade-in">
                                    <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center overflow-hidden">
                                        {selectedTeacherDetails.photoUrl ? (
                                            <img src={selectedTeacherDetails.photoUrl} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-5 h-5 text-slate-500" />
                                        )}
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">{selectedTeacherDetails.name}</p>
                                        <p className="text-slate-500 dark:text-slate-400 text-xs">Teaches: {selectedTeacherDetails.subjects.join(', ')}</p>
                                    </div>
                                </div>
                            )}
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Message / Comment</label>
                                <textarea 
                                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white min-h-[120px]"
                                    placeholder="Write your message regarding student progress..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={sendingFeedback || !selectedTeacher || !message}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {sendingFeedback ? <Loader2 className="animate-spin w-5 h-5" /> : <>Send Message <Send className="w-4 h-4" /></>}
                            </button>
                        </form>
                    )}
                </div>

                {/* General Communication */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/50 rounded-xl p-6 h-fit">
                    <h3 className="font-bold text-blue-900 dark:text-blue-200 mb-2">School Administration</h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mb-6">
                        For urgent matters or general inquiries, please contact the school administration directly.
                    </p>
                    <div className="space-y-3">
                         <button className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                             <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full text-blue-600 dark:text-blue-400">
                                <Phone className="w-4 h-4" />
                             </div>
                             <div className="text-left">
                                 <p className="font-bold text-sm">Call Administration</p>
                                 <p className="text-xs text-slate-500 dark:text-slate-400">0906 70 32 47</p>
                             </div>
                         </button>
                         <button className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                             <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full text-blue-600 dark:text-blue-400">
                                <Mail className="w-4 h-4" />
                             </div>
                             <div className="text-left">
                                 <p className="font-bold text-sm">Email Office</p>
                                 <p className="text-xs text-slate-500 dark:text-slate-400">admin@school.edu.et</p>
                             </div>
                         </button>
                    </div>
                </div>
            </div>
        </div>
    );
};