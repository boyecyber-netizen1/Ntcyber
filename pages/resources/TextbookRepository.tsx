import React, { useEffect, useState, useContext, useRef } from 'react';
import { SchoolContext, AuthContext } from '../../App';
import { api } from '../../services/api';
import { GradeLevel, StreamType, Textbook, UserRole } from '../../types';
import { Book, Search, Filter, Download, Plus, X, Upload, FileText, Layers, Eye, ExternalLink, ChevronRight, Maximize2 } from 'lucide-react';

export const TextbookRepository: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const { authState } = useContext(AuthContext);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [gradeFilter, setGradeFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload Modal
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState<Partial<Textbook>>({
      grade: GradeLevel.GRADE_9,
      subject: '',
      title: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Preview Modal
  const [previewBook, setPreviewBook] = useState<Textbook | null>(null);

  useEffect(() => {
    if (school) {
        setLoading(true);
        api.getTextbooks(school.id).then(data => {
            setTextbooks(data);
            setLoading(false);
        });
    }
  }, [school]);

  const subjects = Array.from(new Set(textbooks.map(t => t.subject))).sort();
  
  const filteredTextbooks = textbooks.filter(book => {
      const matchesGrade = gradeFilter === 'All' || book.grade === gradeFilter;
      const matchesSubject = subjectFilter === 'All' || book.subject === subjectFilter;
      const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            book.subject.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesGrade && matchesSubject && matchesSearch;
  });

  const canUpload = authState.role === UserRole.ADMIN || authState.role === UserRole.DIRECTOR;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setSelectedFile(e.target.files[0]);
      }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!school || !uploadForm.title || !uploadForm.subject || !uploadForm.grade) return;
      
      const fileSize = selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '10 MB';
      
      await api.addTextbook({
          schoolId: school.id,
          title: uploadForm.title,
          subject: uploadForm.subject,
          grade: uploadForm.grade,
          stream: uploadForm.stream,
          fileUrl: '#', // Mock URL
          fileSize: fileSize
      });

      // Reset and refresh
      setIsUploadModalOpen(false);
      setUploadForm({ grade: GradeLevel.GRADE_9, subject: '', title: '' });
      setSelectedFile(null);
      
      const updatedBooks = await api.getTextbooks(school.id);
      setTextbooks(updatedBooks);
  };

  const openPreview = (book: Textbook) => {
      setPreviewBook(book);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading library...</div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
               <Book className="w-8 h-8 text-blue-600 dark:text-blue-500" /> 
               Digital Textbook Repository
           </h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1">Access curriculum materials for all grades and subjects.</p>
        </div>
        
        {canUpload && (
            <button 
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-blue-500/30 transition-all"
            >
                <Upload className="w-5 h-5" /> Upload Textbook
            </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input 
                  type="text" 
                  placeholder="Search by title or subject..." 
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
              />
          </div>
          <div className="flex gap-4">
              <select 
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
              >
                  <option value="All">All Grades</option>
                  {Object.values(GradeLevel).map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
              <select 
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              >
                  <option value="All">All Subjects</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
          </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTextbooks.map(book => (
              <div key={book.id} className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex flex-col">
                  <div 
                    onClick={() => openPreview(book)}
                    className="h-40 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center relative p-6 cursor-pointer"
                  >
                      <Book className="w-16 h-16 text-slate-400 dark:text-slate-500 drop-shadow-sm group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
                      <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm border border-slate-100 dark:border-slate-600">
                          {book.grade}
                      </div>
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                         <span className="bg-white text-slate-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 text-sm shadow-lg">
                             <Eye className="w-4 h-4" /> Preview
                         </span>
                      </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                      <div className="mb-4 h-14">
                          <h3 
                            className="font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer" 
                            title={book.title}
                            onClick={() => openPreview(book)}
                          >
                              {book.title}
                          </h3>
                      </div>
                      
                      <div className="space-y-2 mb-6">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <Layers className="w-4 h-4" /> 
                              <span>{book.subject}</span>
                          </div>
                          {book.stream && (
                             <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                 <Filter className="w-4 h-4" /> 
                                 <span>{book.stream}</span>
                             </div>
                          )}
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <FileText className="w-4 h-4" /> 
                              <span>{book.fileSize} • PDF</span>
                          </div>
                      </div>

                      <div className="mt-auto flex gap-2">
                        <button 
                            onClick={() => openPreview(book)}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm shadow-blue-500/20"
                        >
                            <Eye className="w-4 h-4" /> Read
                        </button>
                        <button className="px-3 py-2.5 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-colors border border-slate-200 dark:border-slate-600">
                            <Download className="w-4 h-4" />
                        </button>
                      </div>
                  </div>
              </div>
          ))}
      </div>
      
      {filteredTextbooks.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <Book className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-slate-500 dark:text-slate-400 text-lg">No textbooks found matching your filters.</p>
          </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Upload New Textbook</h2>
                      <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <form onSubmit={handleUploadSubmit} className="p-6 space-y-5">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Textbook Title</label>
                          <input 
                             required
                             className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                             placeholder="e.g. Grade 11 Biology Student Book"
                             value={uploadForm.title}
                             onChange={e => setUploadForm({...uploadForm, title: e.target.value})}
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                              <input 
                                 required
                                 className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                 placeholder="e.g. Physics"
                                 value={uploadForm.subject}
                                 onChange={e => setUploadForm({...uploadForm, subject: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Grade</label>
                              <select 
                                 className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                 value={uploadForm.grade}
                                 onChange={e => setUploadForm({...uploadForm, grade: e.target.value as GradeLevel})}
                              >
                                  {Object.values(GradeLevel).map(g => <option key={g} value={g}>Grade {g}</option>)}
                              </select>
                          </div>
                      </div>

                      {(uploadForm.grade === GradeLevel.GRADE_11 || uploadForm.grade === GradeLevel.GRADE_12) && (
                          <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Stream (Optional)</label>
                              <select 
                                 className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                 value={uploadForm.stream || ''}
                                 onChange={e => setUploadForm({...uploadForm, stream: e.target.value as StreamType})}
                              >
                                  <option value="">-- General / Common --</option>
                                  <option value={StreamType.NATURAL_SCIENCE}>{StreamType.NATURAL_SCIENCE}</option>
                                  <option value={StreamType.SOCIAL_SCIENCE}>{StreamType.SOCIAL_SCIENCE}</option>
                              </select>
                          </div>
                      )}

                      <div 
                        className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                      >
                          <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                              {selectedFile ? selectedFile.name : "Click to select PDF file"}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">Max file size: 50MB</p>
                          <input 
                              type="file" 
                              ref={fileInputRef} 
                              className="hidden" 
                              accept=".pdf,.epub"
                              onChange={handleFileChange} 
                          />
                      </div>

                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setIsUploadModalOpen(false)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20">Upload Book</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Preview Modal */}
      {previewBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700">
                  {/* Modal Header */}
                  <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                              <Book className="w-5 h-5" />
                          </div>
                          <div>
                              <h2 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">{previewBook.title}</h2>
                              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                  {previewBook.subject} • Grade {previewBook.grade}
                              </p>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <button className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                             <Maximize2 className="w-3 h-3" /> Fullscreen
                          </button>
                          <button 
                            onClick={() => setPreviewBook(null)} 
                            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
                          >
                              <X className="w-5 h-5" />
                          </button>
                      </div>
                  </div>
                  
                  {/* Modal Body / Viewer */}
                  <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative">
                      {previewBook.fileUrl && previewBook.fileUrl !== '#' ? (
                          <iframe 
                            src={`${previewBook.fileUrl}#toolbar=0`} 
                            className="w-full h-full"
                            title="PDF Viewer"
                          />
                      ) : (
                          /* Simulated Viewer for Mock Data */
                          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                              <div className="w-20 h-24 bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 rounded-lg mb-6 flex items-center justify-center animate-pulse">
                                  <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                              </div>
                              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Preview Not Available for Mock Data</h3>
                              <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">
                                  This is a placeholder for the PDF viewer. In a production environment, the actual PDF file would be rendered here using an embedded iframe or a dedicated PDF rendering library.
                              </p>
                              <div className="flex gap-4">
                                  <button onClick={() => setPreviewBook(null)} className="px-6 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                                      Close Viewer
                                  </button>
                                  <button className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 flex items-center gap-2">
                                      <Download className="w-4 h-4" /> Download Instead
                                  </button>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};