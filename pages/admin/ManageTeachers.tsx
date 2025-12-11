import React, { useEffect, useState, useContext, useRef } from 'react';
import { SchoolContext } from '../../App';
import { api } from '../../services/api';
import { Teacher, GradeLevel, StreamType } from '../../types';
import { Plus, Search, Edit, Power, FileText, User, Check, Settings, BookOpen, Layers, X, Download, Upload } from 'lucide-react';

export const ManageTeachers: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'assignments' | 'settings'>('profile');
  
  // Form State for Add/Edit
  const [editingTeacher, setEditingTeacher] = useState<Partial<Teacher>>({});
  const [subjectInput, setSubjectInput] = useState('');
  
  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (school) {
        api.getTeachers(school.id).then(setTeachers);
    }
  }, [school]);

  const filteredTeachers = teachers.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleExportCSV = () => {
    if (filteredTeachers.length === 0) {
      alert("No teachers to export.");
      return;
    }

    const headers = ['Name', 'Subjects', 'Grades', 'Streams', 'Experience (Yrs)', 'Status'];
    const rows = filteredTeachers.map(t => [
      `"${t.name}"`,
      `"${t.subjects.join('; ')}"`,
      `"${t.grades.join('; ')}"`,
      `"${t.streams.join('; ')}"`,
      t.experienceYears,
      t.isActive ? 'Active' : 'Disabled'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Teacher_List_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleToggleStatus = async (id: string) => {
    const newStatus = await api.toggleTeacherStatus(id);
    setTeachers(teachers.map(t => t.id === id ? { ...t, isActive: newStatus } : t));
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!school) return;

    // Construct full teacher object
    const teacherToSave: Teacher = {
        id: editingTeacher.id || '',
        schoolId: school.id,
        name: editingTeacher.name || 'New Teacher',
        subjects: editingTeacher.subjects || [],
        grades: editingTeacher.grades || [],
        streams: editingTeacher.streams || [],
        consentPhoto: editingTeacher.consentPhoto || false,
        isActive: editingTeacher.isActive !== undefined ? editingTeacher.isActive : true,
        averageRating: editingTeacher.averageRating || 0,
        totalRatings: editingTeacher.totalRatings || 0,
        experienceYears: editingTeacher.experienceYears || 0,
        cvUrl: editingTeacher.cvUrl || '',
        photoUrl: editingTeacher.photoUrl || ''
    };

    await api.saveTeacher(teacherToSave);
    setIsModalOpen(false);
    // Refresh list
    api.getTeachers(school.id).then(setTeachers);
  };

  const openAddModal = () => {
      setEditingTeacher({
          schoolId: school?.id,
          subjects: [],
          grades: [],
          streams: [],
          isActive: true,
          consentPhoto: false,
          photoUrl: ''
      });
      setSubjectInput('');
      setActiveTab('profile');
      setIsModalOpen(true);
  };

  const openEditModal = (t: Teacher) => {
      setEditingTeacher({...t});
      setSubjectInput('');
      setActiveTab('profile');
      setIsModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local preview URL
      const objectUrl = URL.createObjectURL(file);
      setEditingTeacher(prev => ({ ...prev, photoUrl: objectUrl }));
    }
  };

  const handleRemovePhoto = () => {
      setEditingTeacher(prev => ({ ...prev, photoUrl: '' }));
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };

  const toggleArrayItem = <T,>(array: T[] | undefined, item: T): T[] => {
      const current = array || [];
      return current.includes(item) 
        ? current.filter(i => i !== item)
        : [...current, item];
  };

  const handleSubjectKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = subjectInput.trim();
      if (val && !editingTeacher.subjects?.includes(val)) {
        setEditingTeacher(prev => ({
            ...prev,
            subjects: [...(prev.subjects || []), val]
        }));
        setSubjectInput('');
      }
    }
  };

  const removeSubject = (subjectToRemove: string) => {
    setEditingTeacher(prev => ({
        ...prev,
        subjects: prev.subjects?.filter(s => s !== subjectToRemove)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Teachers</h1>
              <p className="text-slate-500 text-sm">Add, edit, or disable teacher profiles.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
              </div>
              <button 
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                  <Download className="w-4 h-4" /> Export
              </button>
              <button 
                onClick={openAddModal}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                  <Plus className="w-4 h-4" /> Add Teacher
              </button>
          </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4">Profile</th>
                        <th className="px-6 py-4">Details</th>
                        <th className="px-6 py-4">Classes</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredTeachers.map(teacher => (
                        <tr key={teacher.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden shrink-0 border border-slate-100">
                                        {teacher.photoUrl ? (
                                            <img src={teacher.photoUrl} className="w-full h-full object-cover" alt={teacher.name} />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-slate-100">
                                                <User className="w-5 h-5 text-slate-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{teacher.name}</p>
                                        <p className="text-xs text-slate-500">{teacher.experienceYears} Yrs Exp.</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                <div className="flex flex-wrap gap-1">
                                    {teacher.subjects.map(s => (
                                        <span key={s} className="inline-block bg-slate-100 px-2 py-0.5 rounded text-xs">{s}</span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                <div className="text-xs font-medium text-slate-800">Grades: {teacher.grades.join(', ')}</div>
                                <div className="text-xs text-slate-500">{teacher.streams.join(', ')}</div>
                            </td>
                            <td className="px-6 py-4">
                                <button 
                                onClick={() => handleToggleStatus(teacher.id)}
                                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${teacher.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                                >
                                    {teacher.isActive ? 'Active' : 'Disabled'}
                                </button>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => openEditModal(teacher)} className="p-2 hover:bg-slate-200 rounded-md text-slate-600 transition-colors"><Edit className="w-4 h-4" /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {filteredTeachers.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                                No teachers found matching "{searchTerm}"
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>

      {/* Add/Edit Modal with Tabs */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <div>
                          <h2 className="text-lg font-bold text-slate-900">{editingTeacher.id ? 'Edit Teacher' : 'Add New Teacher'}</h2>
                          <p className="text-xs text-slate-500 mt-0.5">Manage faculty information</p>
                      </div>
                      <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors bg-white rounded-full p-1 border border-slate-200 hover:border-slate-300">
                          <Plus className="w-5 h-5 rotate-45" />
                      </button>
                  </div>

                  {/* Tab Navigation */}
                  <div className="flex border-b border-slate-200 px-6 pt-2">
                    <button 
                        onClick={() => setActiveTab('profile')}
                        className={`flex-1 pb-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'profile' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                    >
                        <User className="w-4 h-4" /> Profile
                    </button>
                    <button 
                        onClick={() => setActiveTab('assignments')}
                        className={`flex-1 pb-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'assignments' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                    >
                        <BookOpen className="w-4 h-4" /> Assignments
                    </button>
                    <button 
                        onClick={() => setActiveTab('settings')}
                        className={`flex-1 pb-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'settings' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                    >
                        <Settings className="w-4 h-4" /> Settings
                    </button>
                  </div>

                  {/* Tab Content */}
                  <form onSubmit={handleSaveTeacher} className="flex-1 overflow-y-auto flex flex-col bg-slate-50/30">
                      <div className="p-6 space-y-5 flex-1">
                          {activeTab === 'profile' && (
                              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                  
                                  {/* Photo Upload Section */}
                                  <div className="flex flex-col items-center justify-center">
                                     <div className="relative group">
                                         <div className="w-28 h-28 rounded-full border-4 border-white shadow-md overflow-hidden bg-slate-200 flex items-center justify-center">
                                             {editingTeacher.photoUrl ? (
                                                 <img src={editingTeacher.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                                             ) : (
                                                 <User className="w-12 h-12 text-slate-400" />
                                             )}
                                         </div>
                                         
                                         <button 
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute bottom-0 right-0 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95 border-2 border-white"
                                            title="Upload Photo"
                                         >
                                            <Upload className="w-4 h-4" />
                                         </button>

                                         {editingTeacher.photoUrl && (
                                            <button 
                                                type="button"
                                                onClick={handleRemovePhoto}
                                                className="absolute top-0 right-0 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md transition-transform hover:scale-110 border-2 border-white"
                                                title="Remove Photo"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                         )}
                                     </div>
                                     <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handlePhotoUpload}
                                     />
                                     <p className="text-xs text-slate-500 mt-2">Upload profile picture</p>
                                  </div>

                                  <div className="space-y-5">
                                      <div>
                                          <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                                          <div className="relative">
                                              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                              <input 
                                                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                                                value={editingTeacher.name || ''}
                                                onChange={e => setEditingTeacher({...editingTeacher, name: e.target.value})}
                                                placeholder="e.g. Abebe Bikila"
                                                required
                                              />
                                          </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1.5">Experience (Years)</label>
                                        <input 
                                            type="number"
                                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                                            value={editingTeacher.experienceYears || 0}
                                            onChange={e => setEditingTeacher({...editingTeacher, experienceYears: parseInt(e.target.value)})}
                                            min={0}
                                        />
                                    </div>
                                  </div>
                              </div>
                          )}

                          {activeTab === 'assignments' && (
                              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                  <div>
                                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Subjects</label>
                                      <div className="w-full p-2 border border-slate-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 bg-white transition-shadow min-h-[42px] flex flex-wrap gap-2">
                                        {editingTeacher.subjects?.map((subject) => (
                                            <span key={subject} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-sm font-medium flex items-center gap-1">
                                                {subject}
                                                <button type="button" onClick={() => removeSubject(subject)} className="text-blue-500 hover:text-blue-900 focus:outline-none">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                        <input 
                                            className="flex-1 min-w-[120px] outline-none text-sm bg-transparent"
                                            value={subjectInput}
                                            onChange={e => setSubjectInput(e.target.value)}
                                            onKeyDown={handleSubjectKeyDown}
                                            placeholder={editingTeacher.subjects?.length === 0 ? "Type subject & press Enter..." : "Add another..."}
                                        />
                                      </div>
                                      <p className="text-xs text-slate-500 mt-1">Press <strong>Enter</strong> or <strong>Comma</strong> to add a subject.</p>
                                  </div>

                                  <div>
                                      <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                        <BookOpen className="w-4 h-4 text-slate-400" /> Assigned Grades
                                      </label>
                                      <div className="flex flex-wrap gap-2">
                                            {Object.values(GradeLevel).map(grade => (
                                                <button
                                                    type="button"
                                                    key={grade}
                                                    onClick={() => setEditingTeacher({ ...editingTeacher, grades: toggleArrayItem(editingTeacher.grades, grade) })}
                                                    className={`px-3 py-1.5 text-sm rounded-lg border transition-all flex items-center gap-2 ${
                                                        editingTeacher.grades?.includes(grade) 
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-100' 
                                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {editingTeacher.grades?.includes(grade) && <Check className="w-3 h-3" />}
                                                    Grade {grade}
                                                </button>
                                            ))}
                                      </div>
                                  </div>

                                  <div>
                                      <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                        <Layers className="w-4 h-4 text-slate-400" /> Assigned Streams
                                      </label>
                                      <div className="flex flex-wrap gap-2">
                                            {Object.values(StreamType).map(stream => (
                                                <button
                                                    type="button"
                                                    key={stream}
                                                    onClick={() => setEditingTeacher({ ...editingTeacher, streams: toggleArrayItem(editingTeacher.streams, stream) })}
                                                    className={`px-3 py-1.5 text-sm rounded-lg border transition-all flex items-center gap-2 ${
                                                        editingTeacher.streams?.includes(stream) 
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-100' 
                                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {editingTeacher.streams?.includes(stream) && <Check className="w-3 h-3" />}
                                                    {stream}
                                                </button>
                                            ))}
                                      </div>
                                  </div>
                              </div>
                          )}

                          {activeTab === 'settings' && (
                              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                    <label className="block text-sm font-bold text-slate-700 mb-3">Account Status</label>
                                    <div className="flex items-center gap-6">
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                name="status"
                                                checked={editingTeacher.isActive === true}
                                                onChange={() => setEditingTeacher({...editingTeacher, isActive: true})}
                                                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-slate-700 group-hover:text-blue-600 transition-colors">Active</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                name="status"
                                                checked={editingTeacher.isActive === false}
                                                onChange={() => setEditingTeacher({...editingTeacher, isActive: false})}
                                                className="w-4 h-4 text-red-600 focus:ring-red-500"
                                            />
                                            <span className="text-sm text-slate-700 group-hover:text-red-600 transition-colors">Disabled</span>
                                        </label>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-3 border-t border-slate-100 pt-2">Disabled teachers will not appear in student search results.</p>
                                 </div>

                                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                    <label className="block text-sm font-bold text-slate-700 mb-3">Privacy & Consent</label>
                                    <div className="flex items-center gap-4">
                                        <div 
                                            className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${editingTeacher.consentPhoto ? 'bg-blue-600' : 'bg-slate-300'}`} 
                                            onClick={() => setEditingTeacher({...editingTeacher, consentPhoto: !editingTeacher.consentPhoto})}
                                        >
                                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${editingTeacher.consentPhoto ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </div>
                                        <span className="text-sm text-slate-700 font-medium">Photo Consent Granted</span>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-3 border-t border-slate-100 pt-2">
                                        Toggle whether the teacher has consented to show their photo publicly.
                                    </p>
                                 </div>
                              </div>
                          )}
                      </div>

                      <div className="p-5 border-t border-slate-200 bg-white flex gap-3">
                          <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors font-medium">Cancel</button>
                          <button type="submit" className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-all hover:shadow-blue-500/20">Save Teacher</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};