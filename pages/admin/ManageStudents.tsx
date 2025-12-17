import React, { useEffect, useState, useContext } from 'react';
import { SchoolContext } from '../../App';
import { api } from '../../services/api';
import { Student, GradeLevel, StreamType } from '../../types';
import { Plus, Search, Edit, Trash2, User, Check, X, GraduationCap, Mail } from 'lucide-react';

export const ManageStudents: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [editingStudent, setEditingStudent] = useState<Partial<Student>>({});

  useEffect(() => {
    if (school) {
        api.getStudents(school.id).then(setStudents);
    }
  }, [school]);

  const filteredStudents = students.filter(s => 
      s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!school) return;

    const studentToSave: Student = {
        id: editingStudent.id || '',
        schoolId: school.id,
        name: editingStudent.name || 'Student',
        email: editingStudent.email || '',
        grade: editingStudent.grade || GradeLevel.GRADE_9,
        stream: editingStudent.stream || undefined,
        section: editingStudent.section || 'A',
        // Default to stream if grade 11/12
        ...( (editingStudent.grade === GradeLevel.GRADE_11 || editingStudent.grade === GradeLevel.GRADE_12) && !editingStudent.stream ? { stream: StreamType.NATURAL_SCIENCE } : {})
    };

    await api.saveStudent(studentToSave);
    setIsModalOpen(false);
    api.getStudents(school.id).then(setStudents);
  };

  const handleDeleteStudent = async (id: string) => {
      if (confirm('Are you sure you want to remove this student?')) {
          await api.deleteStudent(id);
          setStudents(students.filter(s => s.id !== id));
      }
  };

  const openAddModal = () => {
      setEditingStudent({
          schoolId: school?.id,
          grade: GradeLevel.GRADE_9,
          section: 'A'
      });
      setIsModalOpen(true);
  };

  const openEditModal = (student: Student) => {
      setEditingStudent({ ...student });
      setIsModalOpen(true);
  };

  // Section Options Logic: Grade 9 (A-I), others (A-E)
  const getSectionOptions = (grade?: GradeLevel) => {
      if (grade === GradeLevel.GRADE_9) {
          return ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
      }
      return ['A', 'B', 'C', 'D', 'E'];
  };

  const sectionOptions = getSectionOptions(editingStudent.grade);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manage Students</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Register students for system access.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white transition-all focus:bg-white dark:focus:bg-slate-950"
                  />
              </div>
              <button 
                onClick={openAddModal}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-blue-500/20 hover:scale-105"
              >
                  <Plus className="w-4 h-4" /> Add Student
              </button>
          </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-100 dark:border-slate-700">
                    <tr>
                        <th className="px-6 py-4">Student Name</th>
                        <th className="px-6 py-4">Email / Login</th>
                        <th className="px-6 py-4">Class</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredStudents.map(student => (
                        <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                                        <User className="w-4 h-4" />
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white text-sm">{student.name}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                                {student.email || <span className="text-slate-400 italic">No email</span>}
                            </td>
                            <td className="px-6 py-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium border border-blue-100 dark:border-blue-900/50">
                                        Grade {student.grade}{student.section ? `-${student.section}` : ''}
                                    </span>
                                    {student.stream && (
                                        <span className="px-2 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded text-xs font-medium border border-purple-100 dark:border-purple-900/50">
                                            {student.stream}
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                <button 
                                    onClick={() => openEditModal(student)} 
                                    className="p-2 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-600 transition-colors shadow-sm"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => handleDeleteStudent(student.id)} 
                                    className="p-2 bg-white dark:bg-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 rounded-lg border border-slate-200 dark:border-slate-600 transition-colors shadow-sm"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                No students found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{editingStudent.id ? 'Edit Student' : 'Add Student'}</h2>
                      <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <form onSubmit={handleSaveStudent} className="space-y-4">
                      <div>
                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                          <div className="relative">
                              <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                              <input 
                                required
                                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white" 
                                placeholder="Student Name"
                                value={editingStudent.name || ''}
                                onChange={e => setEditingStudent({...editingStudent, name: e.target.value})}
                              />
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Email (For Login)</label>
                          <div className="relative">
                              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                              <input 
                                type="email"
                                required
                                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white" 
                                placeholder="student@school.edu.et"
                                value={editingStudent.email || ''}
                                onChange={e => setEditingStudent({...editingStudent, email: e.target.value})}
                              />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Grade</label>
                              <select 
                                className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                value={editingStudent.grade}
                                onChange={e => setEditingStudent({...editingStudent, grade: e.target.value as GradeLevel, section: 'A'})}
                              >
                                  {Object.values(GradeLevel).map(g => (
                                      <option key={g} value={g}>Grade {g}</option>
                                  ))}
                              </select>
                          </div>
                          <div>
                              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Section</label>
                              <select 
                                className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                value={editingStudent.section || 'A'}
                                onChange={e => setEditingStudent({...editingStudent, section: e.target.value})}
                              >
                                  {sectionOptions.map(opt => (
                                      <option key={opt} value={opt}>Section {opt}</option>
                                  ))}
                              </select>
                          </div>
                      </div>

                      {(editingStudent.grade === GradeLevel.GRADE_11 || editingStudent.grade === GradeLevel.GRADE_12) && (
                          <div>
                              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Stream</label>
                              <select 
                                className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                value={editingStudent.stream || ''}
                                onChange={e => setEditingStudent({...editingStudent, stream: e.target.value as StreamType})}
                              >
                                  <option value={StreamType.NATURAL_SCIENCE}>{StreamType.NATURAL_SCIENCE}</option>
                                  <option value={StreamType.SOCIAL_SCIENCE}>{StreamType.SOCIAL_SCIENCE}</option>
                              </select>
                          </div>
                      )}

                      <div className="pt-4 flex gap-3">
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
                              Save Student
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};