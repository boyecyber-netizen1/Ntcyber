import React, { useEffect, useState, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { AuthContext } from '../App';
import { RATING_CRITERIA_LABELS, RatingCriteria, Teacher, UserRole, GradeLevel, StreamType } from '../types';
import { StarRating } from '../components/StarRating';
import { User, FileText, Briefcase, GraduationCap, CheckCircle, Edit, Save, X, Power, Upload, BookOpen, Layers, MessageSquare, Quote, Shield } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

export const TeacherDetail: React.FC = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const navigate = useNavigate();
  const { authState } = useContext(AuthContext);
  
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit Form State
  const [editForm, setEditForm] = useState<Partial<Teacher>>({});

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Rating Form State
  const [ratingValues, setRatingValues] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    if (teacherId) {
      const fetchData = async () => {
        setLoading(true);
        const t = await api.getTeacherById(teacherId);
        const a = await api.getTeacherAnalytics(teacherId);
        setTeacher(t || null);
        setEditForm(t || {});
        setAnalytics(a);
        setLoading(false);
      };
      fetchData();
    }
  }, [teacherId]);

  const handleRatingSubmit = async () => {
    if (!teacher) return;
    const criteria = Object.keys(RATING_CRITERIA_LABELS);
    if (criteria.some(c => !ratingValues[c])) {
        alert("Please rate all criteria.");
        return;
    }
    setIsSubmittingRating(true);
    await api.submitRating(teacher.id, ratingValues as Record<RatingCriteria, number>, comment);
    setIsSubmittingRating(false);
    setRatingSubmitted(true);
  };

  const handleSaveProfile = async () => {
      if (!teacher || !editForm) return;
      const updatedTeacher = { ...teacher, ...editForm } as Teacher;
      await api.saveTeacher(updatedTeacher);
      setTeacher(updatedTeacher);
      setIsEditing(false);
  };

  const toggleStatus = async () => {
      if (!teacher) return;
      const newStatus = await api.toggleTeacherStatus(teacher.id);
      setTeacher({ ...teacher, isActive: newStatus });
      setEditForm({ ...editForm, isActive: newStatus });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local preview URL
      const objectUrl = URL.createObjectURL(file);
      setEditForm(prev => ({ ...prev, photoUrl: objectUrl }));
    }
  };

  // Helper for array toggling in edit mode
  const toggleArrayItem = <T,>(array: T[] | undefined, item: T): T[] => {
      const current = array || [];
      return current.includes(item) 
        ? current.filter(i => i !== item)
        : [...current, item];
  };

  if (loading) return <div className="p-10 text-center">Loading Teacher Profile...</div>;
  if (!teacher) return <div className="p-10 text-center">Teacher not found.</div>;

  const canEdit = authState.role === UserRole.ADMIN || authState.role === UserRole.DIRECTOR;
  const isStudent = authState.role === UserRole.STUDENT;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
         <div className="relative h-32 bg-gradient-to-r from-blue-600 to-indigo-700">
            {canEdit && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-medium backdrop-blur-sm flex items-center gap-2 transition-colors"
                >
                    <Edit className="w-4 h-4" /> Edit Profile
                </button>
            )}
            {isEditing && (
                <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                        onClick={() => setIsEditing(false)}
                        className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-medium backdrop-blur-sm flex items-center gap-2"
                    >
                        <X className="w-4 h-4" /> Cancel
                    </button>
                    <button 
                        onClick={handleSaveProfile}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" /> Save Changes
                    </button>
                </div>
            )}
         </div>
         <div className="px-8 pb-8">
            <div className="relative flex flex-col md:flex-row items-start md:items-end -mt-12 mb-6 gap-6">
               <div className="w-32 h-32 rounded-2xl bg-white p-1 shadow-lg relative group">
                   <div className="w-full h-full rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
                        {editForm.photoUrl || teacher.photoUrl ? (
                            <img src={editForm.photoUrl || teacher.photoUrl} alt={teacher.name} className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-12 h-12 text-slate-300" />
                        )}
                   </div>
                   
                   {/* Photo Upload Overlay */}
                   {isEditing && (
                       <>
                           <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-black/60 rounded-xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                           >
                               <Upload className="text-white w-6 h-6 mb-1" />
                               <span className="text-white text-[10px] font-semibold uppercase tracking-wide">Change Photo</span>
                           </div>
                           <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*"
                                onChange={handlePhotoUpload}
                           />
                       </>
                   )}
               </div>
               
               <div className="flex-1 w-full">
                   {isEditing ? (
                       <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner mt-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Full Name</label>
                                    <input 
                                        className="w-full p-2 border border-slate-300 rounded font-bold text-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                                        value={editForm.name} 
                                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                                    />
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Experience (Yrs)</label>
                                   <input 
                                       type="number"
                                       className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                                       value={editForm.experienceYears} 
                                       onChange={e => setEditForm({...editForm, experienceYears: parseInt(e.target.value)})}
                                   />
                               </div>
                           </div>
                           
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Subjects (Comma Separated)</label>
                               <input 
                                   className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                                   value={editForm.subjects?.join(', ')} 
                                   onChange={e => setEditForm({...editForm, subjects: e.target.value.split(',').map(s => s.trim())})}
                               />
                           </div>

                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Grades Selection */}
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block flex items-center gap-1"><BookOpen className="w-3 h-3"/> Grades Taught</label>
                                    <div className="flex flex-wrap gap-2">
                                        {Object.values(GradeLevel).map(grade => (
                                            <button
                                                type="button"
                                                key={grade}
                                                onClick={() => setEditForm({ ...editForm, grades: toggleArrayItem(editForm.grades, grade) })}
                                                className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                                    editForm.grades?.includes(grade) 
                                                    ? 'bg-blue-600 text-white border-blue-600' 
                                                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                                                }`}
                                            >
                                                Grade {grade}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Streams Selection */}
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block flex items-center gap-1"><Layers className="w-3 h-3"/> Streams</label>
                                    <div className="flex flex-wrap gap-2">
                                        {Object.values(StreamType).map(stream => (
                                            <button
                                                type="button"
                                                key={stream}
                                                onClick={() => setEditForm({ ...editForm, streams: toggleArrayItem(editForm.streams, stream) })}
                                                className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                                    editForm.streams?.includes(stream) 
                                                    ? 'bg-indigo-600 text-white border-indigo-600' 
                                                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                                                }`}
                                            >
                                                {stream}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                           </div>

                           <div className="flex items-center gap-6 pt-2 border-t border-slate-200 mt-2">
                               <label className="flex items-center gap-2 cursor-pointer select-none">
                                   <input 
                                       type="checkbox" 
                                       checked={editForm.consentPhoto} 
                                       onChange={e => setEditForm({...editForm, consentPhoto: e.target.checked})}
                                       className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                   />
                                   <span className="text-sm font-medium text-slate-700">Photo Consent</span>
                               </label>
                               
                               <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-slate-700">Profile Status:</span>
                                    <button 
                                        type="button"
                                        onClick={toggleStatus}
                                        className={`text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1 transition-colors ${
                                            editForm.isActive 
                                            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                                        }`}
                                    >
                                        <Power className="w-3 h-3" /> {editForm.isActive ? 'Active' : 'Disabled'}
                                    </button>
                               </div>
                           </div>
                       </div>
                   ) : (
                       <>
                           <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                               {teacher.name}
                               {!teacher.isActive && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">Inactive</span>}
                           </h1>
                           <div className="flex flex-wrap gap-4 mt-2 text-slate-600 text-sm">
                               <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {teacher.experienceYears} Years Exp.</span>
                               <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> {teacher.subjects.join(', ')}</span>
                               {teacher.grades.length > 0 && (
                                   <span className="flex items-center gap-1.5">
                                       <BookOpen className="w-4 h-4" /> Grades: {teacher.grades.join(', ')}
                                   </span>
                               )}
                               {teacher.streams.length > 0 && (
                                   <span className="flex items-center gap-1.5">
                                       <Layers className="w-4 h-4" /> {teacher.streams.join(', ')}
                                   </span>
                               )}
                               {teacher.cvUrl && (
                                   <a href={teacher.cvUrl} className="flex items-center gap-1.5 text-blue-600 hover:underline">
                                       <FileText className="w-4 h-4" /> Download CV
                                   </a>
                               )}
                           </div>
                       </>
                   )}
               </div>
               
               {!isEditing && (
                    <div className="flex flex-col items-center md:items-end">
                        <div className="text-3xl font-bold text-slate-900 flex items-center gap-1">
                            {teacher.averageRating} <span className="text-yellow-400 text-2xl">★</span>
                        </div>
                        <div className="text-sm text-slate-500">{teacher.totalRatings} Ratings</div>
                    </div>
               )}
            </div>
         </div>
      </div>

      {/* Analytics Section */}
      <div className="mt-8 pt-8 border-t border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Radar className="w-5 h-5 text-blue-600" /> Performance Analytics
          </h3>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={analytics.chartData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fontWeight: 500 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 5]} />
                          <Radar name={teacher.name} dataKey="Teacher" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.5} />
                          <Tooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      </RadarChart>
                  </ResponsiveContainer>
              </div>
          </div>
      </div>

      {/* Feedback Section */}
      <div className="mt-8 pt-8 border-t border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" /> Anonymous Feedback
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
              {analytics.recentComments && analytics.recentComments.length > 0 ? (
                  analytics.recentComments.map((c: any, i: number) => (
                      <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                          <div className="flex items-start gap-4">
                              <div className="p-3 bg-slate-100 rounded-full text-slate-400 shrink-0">
                                   <User className="w-5 h-5" />
                              </div>
                              <div className="flex-1">
                                  <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Anonymous Student</span>
                                      <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                          {c.date}
                                      </span>
                                  </div>
                                  <div className="relative">
                                      <Quote className="absolute -top-1 -left-2 w-3 h-3 text-indigo-200 transform -scale-x-100" />
                                      <p className="text-slate-700 leading-relaxed text-sm pl-2">
                                          {c.text}
                                      </p>
                                  </div>
                              </div>
                          </div>
                      </div>
                  ))
              ) : (
                  <div className="col-span-full p-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                      <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">No feedback comments available yet.</p>
                      <p className="text-slate-400 text-sm">Be the first to leave a review!</p>
                  </div>
              )}
          </div>

          {isStudent && (
              <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl shadow-sm border border-slate-200 p-8">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Leave Your Feedback</h2>
                  <p className="text-slate-500 mb-8 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-green-500" />
                      Rate your experience and leave a constructive comment. Your identity is protected.
                  </p>
                  
                  {ratingSubmitted ? (
                      <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center text-green-800 animate-in fade-in zoom-in">
                          <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-600" />
                          <p className="font-bold text-lg">Thank you! Your rating has been submitted.</p>
                      </div>
                  ) : (
                      <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-4">
                              {Object.entries(RATING_CRITERIA_LABELS).map(([key, label]) => (
                                  <div key={key} className="flex items-center justify-between border-b border-slate-50 pb-2">
                                      <span className="text-slate-700 font-medium text-sm">{label}</span>
                                      <StarRating value={ratingValues[key] || 0} onChange={(v) => setRatingValues(prev => ({...prev, [key]: v}))} size="sm" />
                                  </div>
                              ))}
                          </div>
                          
                          <div className="pt-4">
                              <label className="block text-sm font-bold text-slate-700 mb-2">Additional Comments</label>
                              <textarea 
                                 className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                 rows={4}
                                 placeholder="Share constructive feedback regarding teaching style, clarity, or classroom management..."
                                 value={comment}
                                 onChange={(e) => setComment(e.target.value)}
                              />
                          </div>

                          <button 
                            onClick={handleRatingSubmit}
                            disabled={isSubmittingRating}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-70 shadow-lg shadow-blue-500/20"
                          >
                              {isSubmittingRating ? 'Submitting...' : 'Submit Anonymous Review'}
                          </button>
                      </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};