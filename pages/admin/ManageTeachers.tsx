import React, { useEffect, useState, useContext, useRef } from 'react';
import { SchoolContext } from '../../App';
import { api } from '../../services/api';
import { Teacher, GradeLevel, StreamType, UserRole } from '../../types';
import { Plus, Search, Edit, User, Check, Settings, BookOpen, Layers, X, Download, Upload, KeyRound, Lock, Trash2, RefreshCw, Briefcase, Star, FileText } from 'lucide-react';

export const ManageTeachers: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'assignments' | 'account' | 'settings'>('profile');
  
  // Form State for Add/Edit
  const [editingTeacher, setEditingTeacher] = useState<Partial<Teacher>>({});
  const [subjectInput, setSubjectInput] = useState('');
  
  // Account Credential State
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [accountStatus, setAccountStatus] = useState<'none' | 'active'>('none');
  
  // File Input Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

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

    const headers = ['Name', 'Subjects', 'Grades', 'Streams', 'Experience (Yrs)', 'Average Rating', 'Total Ratings', 'Status'];
    const rows = filteredTeachers.map(t => [
      `"${t.name}"`,
      `"${t.subjects.join('; ')}"`,
      `"${t.grades.join('; ')}"`,
      `"${t.streams.join('; ')}"`,
      t.experienceYears,
      t.averageRating,
      t.totalRatings,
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

    const savedTeacher = await api.saveTeacher(teacherToSave);

    // If credentials provided, create/update user account
    if (teacherUsername) {
        await api.createStaffUser({
            name: savedTeacher.name,
            username: teacherUsername,
            password: teacherPassword || undefined, // undefined keeps old password
            role: UserRole.TEACHER,
            schoolId: school.id,
            id: savedTeacher.id // Link the Teacher ID to the User ID
        });
        
        // Reset credential fields after successful save
        setTeacherUsername('');
        setTeacherPassword('');
    }

    setIsModalOpen(false);
    // Refresh list
    api.getTeachers(school.id).then(setTeachers);
  };

  const handleRevokeAccess = async () => {
      if (editingTeacher.id && confirm("Are you sure you want to revoke portal access for this teacher? They will no longer be able to login.")) {
          await api.revokeStaffAccess(editingTeacher.id);
          setAccountStatus('none');
          setTeacherUsername('');
          setTeacherPassword('');
          alert("Access revoked.");
      }
  };

  const generatePassword = () => {
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
      let pass = "";
      for(let i=0; i<8; i++) {
          pass += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setTeacherPassword(pass);
  };

  const openAddModal = () => {
      setEditingTeacher({
          schoolId: school?.id,
          subjects: [],
          grades: [],
          streams: [],
          isActive: true,
          consentPhoto: false,
          photoUrl: '',
          cvUrl: ''
      });
      setSubjectInput('');
      setTeacherUsername('');
      setTeacherPassword('');
      setAccountStatus('none');
      setActiveTab('profile');
      setIsModalOpen(true);
  };

  const openEditModal = async (t: Teacher) => {
      setEditingTeacher({...t});
      setSubjectInput('');
      
      // Fetch account details
      const account = await api.getTeacherAccount(t.id);
      if (account) {
          setTeacherUsername(account.username);
          setAccountStatus('active');
      } else {
          setTeacherUsername('');
          setAccountStatus('none');
      }
      setTeacherPassword(''); // Always clear password for security
      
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

  const handleCvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setEditingTeacher(prev => ({ ...prev, cvUrl: objectUrl }));
    }
  };

  const handleRemoveCv = () => {
      setEditingTeacher(prev => ({ ...prev, cvUrl: '' }));
      if (cvInputRef.current) {
          cvInputRef.current.value = '';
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

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'assignments', label: 'Assignments', icon: BookOpen },
    { id: 'account', label: 'Account', icon: KeyRound },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manage Teachers</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Add, edit, or disable teacher profiles.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search faculty..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white transition-all focus:bg-white dark:focus:bg-slate-950"
                  />
              </div>
              <button 
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 px-4 py-2.5 rounded-xl font-medium transition-colors"
              >
                  <Download className="w-4 h-4" /> <span className="hidden sm:inline">Export Teacher Files</span>
              </button>
              <button 
                onClick={openAddModal}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-blue-500/20 hover:scale-105"
              >
                  <Plus className="w-4 h-4" /> Add Teacher
              </button>
          </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-100 dark:border-slate-700">
                    <tr>
                        <th className="px-6 py-4">Teacher</th>
                        <th className="px-6 py-4">Specialization</th>
                        <th className="px-6 py-4">Assignments</th>
                        <th className="px-6 py-4">Rating</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredTeachers.map(teacher => (
                        <tr key={teacher.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-600">
                                        {teacher.photoUrl ? (
                                            <img src={teacher.photoUrl} className="w-full h-full object-cover" alt={teacher.name} />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <User className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-white text-sm">{teacher.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{teacher.experienceYears} Years Exp.</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                                <div className="flex flex-wrap gap-1">
                                    {teacher.subjects.map(s => (
                                        <span key={s} className="inline-block bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-xs border border-slate-200 dark:border-slate-600">{s}</span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                        <BookOpen className="w-3 h-3" /> Grades: {teacher.grades.join(', ')}
                                    </span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <Layers className="w-3 h-3" /> {teacher.streams.join(', ')}
                                    </span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-1.5">
                                    <div className="px-2 py-1 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800 flex items-center gap-1">
                                        <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{teacher.averageRating ? teacher.averageRating.toFixed(1) : '0.0'}</span>
                                        <Star className="w-3 h-3 text-amber-500" fill="currentColor" />
                                    </div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">({teacher.totalRatings})</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <button 
                                onClick={() => handleToggleStatus(teacher.id)}
                                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all border ${
                                    teacher.isActive 
                                    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800 hover:bg-green-100' 
                                    : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-100'
                                }`}
                                >
                                    {teacher.isActive ? 'Active' : 'Disabled'}
                                </button>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button 
                                    onClick={() => openEditModal(teacher)} 
                                    className="p-2 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-600 transition-colors shadow-sm"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredTeachers.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                                    <Search className="w-8 h-8 mb-2 opacity-50" />
                                    <p>No teachers found matching "{searchTerm}"</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>

      {/* Modern Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                  {/* Modal Header */}
                  <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-10">
                      <div>
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{editingTeacher.id ? 'Edit Faculty Member' : 'Add New Teacher'}</h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage personal details, assignments, and system access.</p>
                      </div>
                      <button 
                        onClick={() => setIsModalOpen(false)} 
                        className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                      >
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  {/* Segmented Control Tabs */}
                  <div className="px-6 pt-4 bg-white dark:bg-slate-900 z-10">
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl flex gap-1">
                        {tabs.map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                                    activeTab === tab.id 
                                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-black/5 dark:ring-white/5' 
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                                }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                  </div>

                  {/* Scrollable Content */}
                  <form onSubmit={handleSaveTeacher} className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50 relative">
                      <div className="p-6">
                          {activeTab === 'profile' && (
                              <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                  {/* Photo Upload */}
                                  <div className="flex flex-col items-center">
                                     <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                         <div className="w-32 h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-lg overflow-hidden bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                             {editingTeacher.photoUrl ? (
                                                 <img src={editingTeacher.photoUrl} alt="Preview" className="w-full h-full object-cover transition-opacity group-hover:opacity-80" />
                                             ) : (
                                                 <User className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                                             )}
                                         </div>
                                         <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                             <Upload className="w-6 h-6 text-white" />
                                         </div>
                                         {editingTeacher.photoUrl && (
                                            <button 
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleRemovePhoto(); }}
                                                className="absolute top-0 right-0 p-1.5 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 border-2 border-white dark:border-slate-800"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                         )}
                                     </div>
                                     <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                                     <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">Click to upload photo</p>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                      <div className="col-span-2">
                                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                                          <div className="relative">
                                              <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                              <input 
                                                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all" 
                                                value={editingTeacher.name || ''}
                                                onChange={e => setEditingTeacher({...editingTeacher, name: e.target.value})}
                                                placeholder="e.g. Abebe Bikila"
                                                required
                                              />
                                          </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Experience (Years)</label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                            <input 
                                                type="number"
                                                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all" 
                                                value={editingTeacher.experienceYears || 0}
                                                onChange={e => setEditingTeacher({...editingTeacher, experienceYears: parseInt(e.target.value)})}
                                                min={0}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Curriculum Vitae</label>
                                          <div className="flex items-center gap-2">
                                              {editingTeacher.cvUrl ? (
                                                  <div className="flex-1 flex items-center justify-between px-3 py-2.5 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
                                                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                                                          <FileText className="w-4 h-4" />
                                                          <span className="text-sm font-medium">CV Attached</span>
                                                      </div>
                                                      <button type="button" onClick={handleRemoveCv} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                                                  </div>
                                              ) : (
                                                  <button
                                                      type="button"
                                                      onClick={() => cvInputRef.current?.click()}
                                                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 border border-dashed border-slate-300 dark:border-slate-600 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                                  >
                                                      <Upload className="w-4 h-4" /> <span className="text-sm">Upload PDF</span>
                                                  </button>
                                              )}
                                              <input type="file" ref={cvInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleCvUpload} />
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          )}

                          {activeTab === 'assignments' && (
                              <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                  {/* Subjects Section */}
                                  <div>
                                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Subjects Taught</label>
                                      <div className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 bg-white dark:bg-slate-800 transition-all min-h-[50px] flex flex-wrap gap-2">
                                        {editingTeacher.subjects?.map((subject) => (
                                            <span key={subject} className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 animate-in zoom-in duration-200">
                                                {subject}
                                                <button type="button" onClick={() => removeSubject(subject)} className="text-blue-500 dark:text-blue-400 hover:text-blue-900 dark:hover:text-white">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                        <input 
                                            className="flex-1 min-w-[150px] p-1.5 outline-none text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400"
                                            value={subjectInput}
                                            onChange={e => setSubjectInput(e.target.value)}
                                            onKeyDown={handleSubjectKeyDown}
                                            placeholder={editingTeacher.subjects?.length === 0 ? "Type subject & Press Enter" : "Add another..."}
                                        />
                                      </div>
                                  </div>

                                  {/* Grades Section */}
                                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <BookOpen className="w-4 h-4 text-slate-400" /> Grade Levels
                                      </label>
                                      <div className="flex flex-wrap gap-2">
                                            {Object.values(GradeLevel).map(grade => (
                                                <button
                                                    type="button"
                                                    key={grade}
                                                    onClick={() => setEditingTeacher({ ...editingTeacher, grades: toggleArrayItem(editingTeacher.grades, grade) })}
                                                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all flex items-center gap-2 ${
                                                        editingTeacher.grades?.includes(grade) 
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-100 dark:ring-blue-900' 
                                                        : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                                                    }`}
                                                >
                                                    {editingTeacher.grades?.includes(grade) && <Check className="w-3 h-3" />}
                                                    Grade {grade}
                                                </button>
                                            ))}
                                      </div>
                                  </div>

                                  {/* Streams Section */}
                                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                        <Layers className="w-4 h-4 text-slate-400" /> Streams
                                      </label>
                                      <div className="flex flex-wrap gap-2">
                                            {Object.values(StreamType).map(stream => (
                                                <button
                                                    type="button"
                                                    key={stream}
                                                    onClick={() => setEditingTeacher({ ...editingTeacher, streams: toggleArrayItem(editingTeacher.streams, stream) })}
                                                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all flex items-center gap-2 ${
                                                        editingTeacher.streams?.includes(stream) 
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-100 dark:ring-indigo-900' 
                                                        : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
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

                          {activeTab === 'account' && (
                             <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                                 <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/50 p-5 rounded-xl flex items-start gap-4">
                                     <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400">
                                        <KeyRound className="w-5 h-5" />
                                     </div>
                                     <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <h3 className="text-blue-900 dark:text-blue-200 font-bold text-sm mb-1">Teacher Portal Access</h3>
                                            {accountStatus === 'active' && (
                                                <button 
                                                    type="button"
                                                    onClick={handleRevokeAccess}
                                                    className="text-red-600 dark:text-red-400 text-xs font-bold hover:underline flex items-center gap-1"
                                                >
                                                    <Trash2 className="w-3 h-3" /> Revoke
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-blue-700 dark:text-blue-300 text-xs leading-relaxed">
                                            Credentials allow the teacher to log in, post results, and view anonymous feedback.
                                            {accountStatus === 'active' && <span className="block mt-1 font-bold text-green-600 dark:text-green-400 flex items-center gap-1"><Check className="w-3 h-3" /> Account Active</span>}
                                        </p>
                                     </div>
                                 </div>
                                 
                                 <div className="space-y-5 bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                                     <div>
                                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Username</label>
                                          <div className="relative">
                                              <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                              <input 
                                                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
                                                placeholder="e.g. teacher_abebe"
                                                value={teacherUsername}
                                                onChange={e => setTeacherUsername(e.target.value)}
                                              />
                                          </div>
                                     </div>
                                     <div>
                                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                                          <div className="relative group">
                                              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-blue-500" />
                                              <input 
                                                type="text" 
                                                className="w-full pl-10 pr-24 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-sm" 
                                                placeholder={accountStatus === 'active' ? "•••••••• (Unchanged)" : "Set a password"}
                                                value={teacherPassword}
                                                onChange={e => setTeacherPassword(e.target.value)}
                                              />
                                              <button 
                                                type="button"
                                                onClick={generatePassword}
                                                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                                              >
                                                  <RefreshCw className="w-3 h-3" /> Generate
                                              </button>
                                          </div>
                                     </div>
                                 </div>
                             </div>
                          )}

                          {activeTab === 'settings' && (
                              <div className="space-y-5 animate-in slide-in-from-right-4 fade-in duration-300">
                                 <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Account Status</label>
                                    <div className="flex items-center gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setEditingTeacher({...editingTeacher, isActive: true})}
                                            className={`flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                editingTeacher.isActive 
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' 
                                                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${editingTeacher.isActive ? 'bg-green-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                                {editingTeacher.isActive && <Check className="w-3 h-3" />}
                                            </div>
                                            <span className="font-bold text-sm">Active</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingTeacher({...editingTeacher, isActive: false})}
                                            className={`flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                !editingTeacher.isActive 
                                                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' 
                                                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${!editingTeacher.isActive ? 'bg-red-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                                {!editingTeacher.isActive && <X className="w-3 h-3" />}
                                            </div>
                                            <span className="font-bold text-sm">Disabled</span>
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-4 px-1">Disabled teachers are hidden from student search results but retain their data.</p>
                                 </div>

                                 <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Public Photo Consent</label>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Allow photo to be visible to students.</p>
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={() => setEditingTeacher({...editingTeacher, consentPhoto: !editingTeacher.consentPhoto})}
                                        className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out ${editingTeacher.consentPhoto ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                                    >
                                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${editingTeacher.consentPhoto ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </button>
                                 </div>
                              </div>
                          )}
                      </div>

                      {/* Footer Actions */}
                      <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-3 sticky bottom-0 z-20">
                          <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)} 
                            className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-bold"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="flex-1 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02]"
                          >
                              Save Changes
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};