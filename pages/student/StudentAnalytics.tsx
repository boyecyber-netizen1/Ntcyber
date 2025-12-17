import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../App';
import { api } from '../../services/api';
import { StudentAnalytics } from '../../types';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, Legend
} from 'recharts';
import { 
    TrendingUp, Award, UserCheck, BookOpen, AlertCircle, 
    ArrowUpRight, ArrowDownRight, Minus 
} from 'lucide-react';

export const StudentAnalyticsDashboard: React.FC = () => {
    const { authState } = useContext(AuthContext);
    const [data, setData] = useState<StudentAnalytics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authState.user && authState.user.id) {
            api.getStudentPerformance(authState.user.id).then(d => {
                setData(d);
                setLoading(false);
            });
        }
    }, [authState.user]);

    if (loading) return <div className="p-10 text-center text-slate-500">Loading Analytics...</div>;
    if (!data) return <div className="p-10 text-center text-slate-500">No data available.</div>;

    const user = authState.user as any;
    const sectionDisplay = user?.section ? ` - Section ${user.section}` : '';

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Academic Analytics</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {user?.name ? `${user.name} • ` : ''} 
                        Grade {user?.grade} 
                        {user?.stream ? ` • ${user.stream}` : ''}
                        {sectionDisplay}
                    </p>
                </div>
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
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-full blur-xl"></div>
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
                        {data.attendancePercentage >= 90 ? 'Excellent' : 'Needs Improvement'}
                    </p>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/10 rounded-full blur-xl"></div>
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
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 relative z-10">Top {(data.classRank / data.totalStudents * 100).toFixed(1)}%</p>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-amber-50 dark:bg-amber-900/10 rounded-full blur-xl"></div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* GPA Trend */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" /> GPA Progression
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

                {/* Comparison Chart */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Subject Performance vs Class Average</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.subjects} barGap={0}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} dy={10} interval={0} />
                                <YAxis hide />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                <Bar dataKey="score" name="My Score" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="classAverage" name="Class Avg" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Subject Detail List */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Subject Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Subject</th>
                                <th className="px-6 py-4">Grade</th>
                                <th className="px-6 py-4">Score</th>
                                <th className="px-6 py-4">Class Avg</th>
                                <th className="px-6 py-4">Trend</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {data.subjects.map((subj, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{subj.subject}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm 
                                            ${subj.grade === 'A' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                                              subj.grade === 'B' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                              subj.grade === 'C' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                              'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                            }`}>
                                            {subj.grade}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">{subj.score} / 100</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{subj.classAverage}</td>
                                    <td className="px-6 py-4">
                                        {subj.trend === 'up' && <span className="flex items-center text-green-600 text-xs font-medium"><ArrowUpRight className="w-3 h-3 mr-1" /> Improving</span>}
                                        {subj.trend === 'down' && <span className="flex items-center text-red-500 text-xs font-medium"><ArrowDownRight className="w-3 h-3 mr-1" /> Declining</span>}
                                        {subj.trend === 'stable' && <span className="flex items-center text-slate-400 text-xs font-medium"><Minus className="w-3 h-3 mr-1" /> Stable</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        {subj.score >= 85 ? (
                                            <span className="text-xs px-2 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full">Strong</span>
                                        ) : subj.score < 70 ? (
                                            <span className="text-xs px-2 py-1 bg-red-50 text-red-700 border border-red-100 rounded-full flex w-fit items-center gap-1">
                                                <AlertCircle className="w-3 h-3" /> Focus Needed
                                            </span>
                                        ) : (
                                            <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-full">Good</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};