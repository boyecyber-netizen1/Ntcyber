import React, { useState, useEffect, useContext } from 'react';
import { SchoolContext } from '../../App';
import { api } from '../../services/api';
import { GradeLevel, StreamType, Teacher } from '../../types';
import { useNavigate } from 'react-router-dom';
import { Search, User, BookOpen } from 'lucide-react';

export const TeacherSelection: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const navigate = useNavigate();
  
  const [grade, setGrade] = useState<GradeLevel | ''>('');
  const [stream, setStream] = useState<StreamType | ''>('');
  const [subject, setSubject] = useState('');
  
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(false);

  // Load teachers when filters change
  useEffect(() => {
    if (!school) return;
    if (!grade) {
      setTeachers([]);
      return;
    }

    // Stream logic: Grade 9/10 are General. 11/12 must select stream.
    if ((grade === GradeLevel.GRADE_11 || grade === GradeLevel.GRADE_12) && !stream) {
      setTeachers([]);
      return;
    }

    const fetchTeachers = async () => {
      setLoading(true);
      const data = await api.getTeachers(
        school.id, 
        grade as GradeLevel, 
        (grade === GradeLevel.GRADE_9 || grade === GradeLevel.GRADE_10) ? StreamType.GENERAL : stream as StreamType,
        subject || undefined
      );
      setTeachers(data);
      setLoading(false);
    };

    fetchTeachers();
  }, [school, grade, stream, subject]);

  const handleRate = (teacherId: string) => {
    navigate(`/student/rate/${teacherId}`);
  };

  if (!school) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Find Your Teacher</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Grade */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Grade</label>
            <select 
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value as GradeLevel);
                setStream(''); // Reset stream
              }}
            >
              <option value="">-- Select --</option>
              <option value={GradeLevel.GRADE_9}>Grade 9</option>
              <option value={GradeLevel.GRADE_10}>Grade 10</option>
              <option value={GradeLevel.GRADE_11}>Grade 11</option>
              <option value={GradeLevel.GRADE_12}>Grade 12</option>
            </select>
          </div>

          {/* Step 2: Stream (Conditional) */}
          {(grade === GradeLevel.GRADE_11 || grade === GradeLevel.GRADE_12) && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Select Stream</label>
              <select 
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={stream}
                onChange={(e) => setStream(e.target.value as StreamType)}
              >
                <option value="">-- Select --</option>
                <option value={StreamType.NATURAL_SCIENCE}>Natural Science</option>
                <option value={StreamType.SOCIAL_SCIENCE}>Social Science</option>
              </select>
            </div>
          )}

          {/* Step 3: Subject (Optional) */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Subject (Optional)</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Maths, English..."
                className="w-full pl-9 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Teachers {teachers.length > 0 && `(${teachers.length})`}
        </h3>
        
        {loading ? (
          <div className="text-center py-10 text-slate-500">Loading teachers...</div>
        ) : teachers.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500">
            {grade ? "No teachers found matching your criteria." : "Please select a Grade to start."}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map(teacher => (
              <div key={teacher.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                       {teacher.consentPhoto && teacher.photoUrl ? (
                         <img src={teacher.photoUrl} alt={teacher.name} className="w-full h-full object-cover" />
                       ) : (
                         <User className="w-8 h-8 text-slate-400" />
                       )}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{teacher.name}</h4>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {teacher.subjects.map(s => (
                          <span key={s} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-slate-500 mb-4">
                     <div className="flex items-center gap-2">
                       <BookOpen className="w-4 h-4" />
                       {teacher.grades.join(', ')}
                     </div>
                  </div>

                  <button 
                    onClick={() => handleRate(teacher.id)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition-colors"
                  >
                    Rate Teacher
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};