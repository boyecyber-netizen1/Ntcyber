import React, { useEffect, useState, useContext } from 'react';
import { SchoolContext } from '../App';
import { api } from '../services/api';
import { Teacher } from '../types';
import { Award, Star } from 'lucide-react';

export const HallOfExcellence: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const [topTeachers, setTopTeachers] = useState<Teacher[]>([]);

  useEffect(() => {
    if (school) {
      api.getTopTeachers(school.id).then(setTopTeachers);
    }
  }, [school]);

  if (!school) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-block p-3 rounded-full bg-amber-100 mb-4">
           <Award className="w-10 h-10 text-amber-600" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Hall of Excellence</h1>
        <p className="text-slate-600 text-lg">Recognizing our highest-rated educators for their dedication.</p>
      </div>

      <div className="space-y-6">
        {topTeachers.map((teacher, index) => (
          <div key={teacher.id} className="relative bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden hover:scale-[1.01] transition-transform">
             {/* Rank Badge */}
             <div className="absolute top-0 left-0 bg-amber-400 text-white font-bold px-4 py-2 rounded-br-xl shadow-md z-10">
                #{index + 1}
             </div>
             
             <div className="flex flex-col sm:flex-row items-center p-6 gap-6">
                 {/* Photo */}
                 <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-amber-100 overflow-hidden shrink-0">
                     {teacher.consentPhoto && teacher.photoUrl ? (
                         <img src={teacher.photoUrl} alt={teacher.name} className="w-full h-full object-cover" />
                     ) : (
                         <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                             No Photo
                         </div>
                     )}
                 </div>

                 {/* Info */}
                 <div className="flex-grow text-center sm:text-left">
                     <h2 className="text-2xl font-bold text-slate-900">{teacher.name}</h2>
                     <p className="text-slate-500 font-medium mb-2">{teacher.subjects.join(', ')}</p>
                     
                     <div className="inline-flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Rating</span>
                        <div className="flex items-center gap-1">
                            <span className="font-bold text-slate-900">{teacher.averageRating}</span>
                            <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
                        </div>
                        <span className="text-xs text-slate-400">({teacher.totalRatings} reviews)</span>
                     </div>
                 </div>

                 {/* Award Title Mock */}
                 <div className="shrink-0 text-center px-4">
                    <div className="text-amber-500 font-bold text-sm tracking-widest uppercase mb-1">Award</div>
                    <div className="text-slate-800 font-serif italic">
                        {index === 0 ? "Platinum Excellence" : index === 1 ? "Gold Standard" : "Silver Merit"}
                    </div>
                 </div>
             </div>
          </div>
        ))}

        {topTeachers.length === 0 && (
            <div className="text-center text-slate-500 py-10">
                Not enough data yet to display rankings.
            </div>
        )}
      </div>
    </div>
  );
};