import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { RATING_CRITERIA_LABELS, RatingCriteria, Teacher } from '../../types';
import { StarRating } from '../../components/StarRating';
import { User, AlertCircle, CheckCircle, MessageSquare } from 'lucide-react';

export const RatingForm: React.FC = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (teacherId) {
      // In a real app, we'd use the school ID from context
      api.getSchools().then(async (schools) => {
         // Hacky find for demo across mock schools
         const schId = schools[0].id; // Defaulting for simplicity in this file
         const allTeachers = await api.getTeachers(schId); 
         // Real implementations would have getTeacherById endpoint
         const t = allTeachers.find(t => t.id === teacherId) || 
                   (await api.getTeachers('sch_demo')).find(t => t.id === teacherId); 
         setTeacher(t || null);
      });
    }
  }, [teacherId]);

  const handleRatingChange = (criteria: string, value: number) => {
    setRatings(prev => ({ ...prev, [criteria]: value }));
  };

  const handleSubmit = async () => {
    if (!teacherId) return;
    
    // Check if all 15 are filled
    const keys = Object.keys(RATING_CRITERIA_LABELS);
    if (keys.some(k => !ratings[k])) {
      alert("Please rate all criteria before submitting.");
      return;
    }

    setSubmitting(true);
    await api.submitRating(teacherId, ratings as Record<RatingCriteria, number>, comment);
    setSubmitting(false);
    setSubmitted(true);
    
    // Redirect after 2 seconds
    setTimeout(() => {
        navigate('/student/filter');
    }, 2500);
  };

  if (!teacher) return <div className="p-8 text-center">Loading teacher details...</div>;

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto mt-12 p-8 bg-green-50 border border-green-200 rounded-2xl text-center animate-in fade-in zoom-in">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-green-800 mb-2">Thank You!</h2>
        <p className="text-green-700">
          Your feedback has been recorded anonymously. You are helping improve education quality.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center border border-slate-200 overflow-hidden shadow-sm">
                 {teacher.consentPhoto && teacher.photoUrl ? (
                    <img src={teacher.photoUrl} alt="" className="w-full h-full object-cover" />
                 ) : (
                    <User className="w-8 h-8 text-slate-400" />
                 )}
            </div>
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Rate {teacher.name}</h1>
                <p className="text-slate-500">{teacher.subjects.join(', ')}</p>
            </div>
        </div>
        
        <div className="p-6">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6 flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">
                    Your rating is <strong>anonymous</strong>. Please be honest, fair, and constructive.
                    You can only rate this teacher once per semester.
                </p>
            </div>

            <div className="space-y-6">
                {Object.entries(RATING_CRITERIA_LABELS).map(([key, label], index) => (
                    <div key={key} className={`p-4 rounded-lg ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="font-medium text-slate-700 text-sm sm:text-base">
                                {index + 1}. {label}
                            </span>
                            <StarRating 
                                value={ratings[key] || 0} 
                                onChange={(val) => handleRatingChange(key, val)} 
                                size="lg"
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Comment Section */}
            <div className="mt-8">
                <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Anonymous Feedback (Optional)
                </label>
                <textarea 
                    className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none bg-slate-50 text-slate-900"
                    rows={4}
                    placeholder="Share constructive comments on teaching style, clarity, or classroom environment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-70"
                >
                    {submitting ? 'Submitting...' : 'Submit Evaluation'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};