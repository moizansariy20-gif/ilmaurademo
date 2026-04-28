
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, Plus, Trash, PencilSimple, GraduationCap, 
  Books, CheckCircle, Clock, WarningCircle, CaretRight,
  ArrowsClockwise, ListNumbers, TextAlignLeft, CalendarBlank
} from 'phosphor-react';
import { Subject, Class, SyllabusChapter } from '../../types.ts';
import { subscribeToSyllabusChapters, addSyllabusChapter, updateSyllabusChapter, deleteSyllabusChapter, addSyllabusChaptersBulk } from '../../services/api.ts';
import { motion, AnimatePresence } from 'motion/react';

interface SyllabusTimelineProps {
  schoolId: string;
  subjects: Subject[];
  classes: Class[];
}

const SyllabusTimeline: React.FC<SyllabusTimelineProps> = ({ subjects, classes }) => {
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [chapters, setChapters] = useState<SyllabusChapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<SyllabusChapter | null>(null);
  const [bulkCount, setBulkCount] = useState<number>(0);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    order: 1,
    expectedCompletionDate: '',
    checkpoints: [] as { id: string; name: string; isCompleted: boolean }[]
  });

  const filteredSubjects = useMemo(() => {
    if (!selectedClassId) return [];
    const selectedClass = classes.find(c => c.id === selectedClassId);
    if (!selectedClass) return [];
    
    // Subjects that have classId matching OR subjects that are in the class's assignments
    return subjects.filter(s => {
      const isDirectlyLinked = s.classId === selectedClassId;
      const isAssigned = selectedClass.subjectAssignments && Object.keys(selectedClass.subjectAssignments).includes(s.id);
      return isDirectlyLinked || isAssigned;
    });
  }, [subjects, selectedClassId, classes]);

  useEffect(() => {
    if (selectedSubjectId) {
      setLoading(true);
      const unsubscribe = subscribeToSyllabusChapters(selectedSubjectId, (data) => {
        setChapters(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setChapters([]);
    }
  }, [selectedSubjectId]);

  const handleOpenModal = (chapter?: SyllabusChapter) => {
    if (chapter) {
      setEditingChapter(chapter);
      setFormData({
        name: chapter.name,
        description: chapter.description || '',
        order: chapter.order,
        expectedCompletionDate: chapter.expectedCompletionDate || '',
        checkpoints: chapter.checkpoints || []
      });
    } else {
      setEditingChapter(null);
      setFormData({
        name: '',
        description: '',
        order: chapters.length > 0 ? Math.max(...chapters.map(c => c.order)) + 1 : 1,
        expectedCompletionDate: '',
        checkpoints: [
          { id: Math.random().toString(36).substr(2, 9), name: 'Lecture Delivered', isCompleted: false },
          { id: Math.random().toString(36).substr(2, 9), name: 'Classwork Completed', isCompleted: false },
          { id: Math.random().toString(36).substr(2, 9), name: 'Homework Assigned', isCompleted: false }
        ]
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    try {
      if (editingChapter) {
        await updateSyllabusChapter(editingChapter.id, formData);
      } else {
        await addSyllabusChapter({ ...formData, subjectId: selectedSubjectId });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error saving chapter:", err);
      alert("Failed to save chapter.");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this chapter?")) {
      await deleteSyllabusChapter(id);
    }
  };

  const toggleCompletion = async (chapter: SyllabusChapter) => {
    const isFinishing = !chapter.isCompleted;
    await updateSyllabusChapter(chapter.id, { 
      isCompleted: isFinishing,
      completedAt: isFinishing ? new Date().toISOString() : null
    });
  };

  const handleBulkGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || bulkCount <= 0) return;
    
    setLoading(true);
    try {
      const newChapters = Array.from({ length: bulkCount }, (_, i) => ({
        schoolId: (subjects.find(s => s.id === selectedSubjectId) as any).schoolId,
        subjectId: selectedSubjectId,
        name: `Chapter ${i + 1}`,
        description: `Summary for Unit ${i + 1}`,
        order: (chapters.length > 0 ? Math.max(...chapters.map(c => c.order)) : 0) + i + 1,
      }));
      
      await addSyllabusChaptersBulk(newChapters);
      setIsBulkModalOpen(false);
      setBulkCount(0);
    } catch (err) {
      console.error("Bulk Generation Error:", err);
      alert("Failed to generate chapters.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
            <Calendar size={36} weight="fill" className="text-[#1e3a8a]" />
            Curriculum Timeline
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Plan and schedule subject chapters across the academic session.</p>
        </div>
        {selectedSubjectId && (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsBulkModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 font-black uppercase text-xs tracking-widest hover:bg-slate-200 dark:hover:bg-slate-600 transition-all shadow-sm active:scale-95 shrink-0"
            >
              <ListNumbers size={18} weight="bold" />
              Generator
            </button>
            <button 
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-6 py-3 bg-[#1e3a8a] text-white font-black uppercase text-xs tracking-widest hover:bg-blue-800 transition-all shadow-lg active:scale-95 shrink-0"
            >
              <Plus size={18} weight="bold" />
              Add Chapter
            </button>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-[#1e293b] p-4 border-2 border-slate-200 dark:border-[#1e293b] flex flex-wrap items-center gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Select Class</label>
          <select 
            value={selectedClassId}
            onChange={(e) => { setSelectedClassId(e.target.value); setSelectedSubjectId(''); }}
            className="w-48 px-3 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold outline-none focus:border-[#1e3a8a]"
          >
            <option value="">Choose Class</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} {c.section ? `- ${c.section}` : ''}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Select Subject</label>
          <select 
            disabled={!selectedClassId}
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-48 px-3 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold outline-none focus:border-[#1e3a8a] disabled:opacity-50"
          >
            <option value="">Choose Subject</option>
            {filteredSubjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] overflow-hidden min-h-[400px]">
        {!selectedSubjectId ? (
          <div className="p-20 text-center flex flex-col items-center">
            <Books size={64} className="text-slate-100 dark:text-slate-700 mb-4" />
            <h3 className="text-xl font-black text-slate-300 dark:text-slate-600 uppercase italic">Select parameters to view timeline</h3>
          </div>
        ) : loading ? (
          <div className="p-20 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-[#1e3a8a] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Compiling Curriculum Map...</p>
          </div>
        ) : (
          <div className="p-8 relative">
            {/* Timeline Vertical Line */}
            <div className="absolute left-12 top-0 bottom-0 w-1 bg-gradient-to-b from-[#1e3a8a]/20 via-[#1e3a8a]/40 to-[#1e3a8a]/20 dark:from-slate-700 dark:via-slate-500 dark:to-slate-700"></div>

            <div className="space-y-12 relative z-10">
              {chapters.length > 0 ? chapters.map((chapter, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={chapter.id} 
                  className="flex gap-10 group"
                >
                  <div className="relative group/check">
                    <div className={`w-8 h-8 rounded-full bg-white dark:bg-[#1e293b] border-4 ${chapter.isCompleted ? 'border-emerald-500 bg-emerald-50 text-emerald-600' : 'border-[#1e3a8a] text-[#1e3a8a]'} flex items-center justify-center font-black text-xs shrink-0 z-10 shadow-lg transition-all group-hover:scale-110 active:scale-95`}>
                      {chapter.isCompleted ? <CheckCircle size={16} weight="bold" /> : chapter.order}
                    </div>
                    {/* Pulsing ring for pending active chapters */}
                    {!chapter.isCompleted && index === chapters.findIndex(c => !c.isCompleted) && (
                      <div className="absolute inset-0 rounded-full border-2 border-[#1e3a8a] animate-ping opacity-20"></div>
                    )}
                  </div>
                  
                  <div className={`flex-1 bg-white dark:bg-[#020617] border-4 shadow-sm p-6 group-hover:shadow-md transition-all relative ${chapter.isCompleted ? 'border-emerald-100 dark:border-emerald-900/30' : 'border-slate-100 dark:border-[#334155] group-hover:border-[#1e3a8a]'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                           <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${chapter.isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500 dark:bg-[#1e293b]'}`}>
                             {chapter.isCompleted ? 'Completed' : 'Status: Pending'}
                           </span>
                           {chapter.expectedCompletionDate && (
                            <span className="text-[9px] font-black uppercase tracking-widest text-[#1e3a8a] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded">
                              Target: {new Date(chapter.expectedCompletionDate).toLocaleDateString()}
                            </span>
                           )}
                        </div>
                        <h3 className={`text-xl font-black uppercase tracking-tighter italic ${chapter.isCompleted ? 'text-slate-400 line-through decoration-emerald-500 decoration-2' : 'text-slate-900 dark:text-white'}`}>
                          {chapter.name}
                        </h3>
                        {chapter.description && (
                          <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed italic border-l-2 border-slate-100 pl-3">{chapter.description}</p>
                        )}
                      </div>
                      
                      <div className="flex flex-col items-end gap-3 shrink-0">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                          <button 
                            onClick={() => toggleCompletion(chapter)}
                            title={chapter.isCompleted ? 'Mark Pending' : 'Mark Completed'}
                            className={`p-2 rounded-lg transition-all shadow-sm active:scale-90 ${chapter.isCompleted ? 'text-amber-600 bg-amber-50 hover:bg-amber-100' : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'}`}
                          >
                            {chapter.isCompleted ? <ArrowsClockwise size={20} weight="bold" /> : <CheckCircle size={20} weight="bold" />}
                          </button>
                          <button 
                            onClick={() => handleOpenModal(chapter)} 
                            title="Edit Chapter"
                            className="p-2 rounded-lg text-slate-400 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 transition-all active:scale-90"
                          >
                            <PencilSimple size={20} weight="bold" />
                          </button>
                          <button 
                            onClick={() => handleDelete(chapter.id)} 
                            title="Delete Chapter"
                            className="p-2 rounded-lg text-slate-400 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-90"
                          >
                            <Trash size={20} weight="bold" />
                          </button>
                        </div>
                        
                        {chapter.isCompleted && chapter.completedAt && (
                          <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-300 uppercase tracking-tighter italic">
                             Actioned at: {new Date(chapter.completedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="py-20 text-center">
                  <WarningCircle size={48} className="mx-auto text-slate-100 mb-4" />
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest italic">No chapters defined for this subject</p>
                  <button onClick={() => handleOpenModal()} className="mt-4 text-[10px] font-black text-[#1e3a8a] border-b-2 border-[#1e3a8a] uppercase tracking-widest pb-1 hover:text-blue-700 transition-all">Setup First Chapter</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-[#1e293b] border-4 border-slate-900 dark:border-zinc-700 p-0 shadow-2xl overflow-hidden font-sans"
            >
              <div className="bg-slate-900 p-4 flex items-center justify-between">
                <h2 className="text-lg font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
                  <CalendarBlank size={20} weight="bold" />
                  {editingChapter ? 'Edit Chapter Blueprint' : 'New Chapter Entry'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                  <Plus size={24} weight="bold" className="rotate-45" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chapter Title *</label>
                    <div className="relative">
                      <TextAlignLeft className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold focus:border-[#1e3a8a] outline-none transition-all uppercase"
                        placeholder="e.g. Introduction to Calculus"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sequence Order</label>
                    <div className="relative">
                      <ListNumbers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="number" 
                        required
                        value={formData.order}
                        onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})}
                        className="w-full pl-10 pr-4 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold focus:border-[#1e3a8a] outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Completion</label>
                    <div className="relative">
                      <CalendarBlank className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="date" 
                        value={formData.expectedCompletionDate}
                        onChange={(e) => setFormData({...formData, expectedCompletionDate: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold focus:border-[#1e3a8a] outline-none"
                      />
                    </div>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Outline / Details</label>
                    <textarea 
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-sm font-bold focus:border-[#1e3a8a] outline-none h-24 resize-none"
                      placeholder="Discussing limits, continuity and derivatives introduction..."
                    />
                  </div>

                  {/* CHECKPOINTS SECTION */}
                  <div className="col-span-2 space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completion Checkpoints</label>
                        <button 
                            type="button"
                            onClick={() => setFormData({
                                ...formData, 
                                checkpoints: [...formData.checkpoints, { id: Math.random().toString(36).substr(2, 9), name: '', isCompleted: false }]
                            })}
                            className="bg-[#1e3a8a] text-white p-1 rounded-md hover:bg-blue-800 transition-all"
                        >
                            <Plus size={12} weight="bold" />
                        </button>
                    </div>
                    
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                        {formData.checkpoints.map((cp, idx) => (
                            <div key={cp.id} className="flex items-center gap-2">
                                <div className="w-6 h-6 flex items-center justify-center bg-slate-100 dark:bg-[#1e293b] text-[10px] font-black text-slate-400 border border-slate-200 dark:border-[#1e293b]">
                                    {idx + 1}
                                </div>
                                <input 
                                    type="text"
                                    value={cp.name}
                                    onChange={(e) => {
                                        const newCPs = [...formData.checkpoints];
                                        newCPs[idx].name = e.target.value;
                                        setFormData({ ...formData, checkpoints: newCPs });
                                    }}
                                    placeholder="Enter checkpoint task..."
                                    className="flex-1 px-3 py-1.5 border-2 border-slate-100 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-xs font-bold focus:border-[#1e3a8a] outline-none transition-all uppercase"
                                />
                                <button 
                                    type="button"
                                    onClick={() => {
                                        const newCPs = formData.checkpoints.filter((_, i) => i !== idx);
                                        setFormData({ ...formData, checkpoints: newCPs });
                                    }}
                                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-md transition-all"
                                >
                                    <Trash size={14} />
                                </button>
                            </div>
                        ))}
                        {formData.checkpoints.length === 0 && (
                            <p className="text-[10px] text-slate-400 italic text-center py-2">No checkpoints added</p>
                        )}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-end gap-3 border-t-2 border-slate-100 dark:border-[#1e293b] pt-6">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-10 py-3 bg-[#1e3a8a] text-white font-black uppercase text-[10px] tracking-widest hover:bg-blue-800 transition-all shadow-lg active:scale-95"
                  >
                    {editingChapter ? 'Commit Update' : 'Establish Chapter'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bulk Generator Modal */}
      <AnimatePresence>
        {isBulkModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBulkModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#1e293b] border-4 border-[#1e3a8a] p-0 shadow-2xl overflow-hidden font-sans"
            >
              <div className="bg-[#1e3a8a] p-4 flex items-center justify-between">
                <h2 className="text-sm font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
                  <ListNumbers size={18} weight="bold" />
                  Timeline Auto-Generator
                </h2>
              </div>

              <form onSubmit={handleBulkGenerate} className="p-6 space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                  <p className="text-[10px] font-bold text-[#1e3a8a] dark:text-blue-400 leading-relaxed italic uppercase">
                    Enter the total number of chapters/units in the book. System will build a sequenced skeleton automatically.
                  </p>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Chapter Count</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    max="50"
                    value={bulkCount || ''}
                    onChange={(e) => setBulkCount(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border-4 border-slate-100 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-2xl font-black text-[#1e3a8a] outline-none text-center"
                    placeholder="e.g. 24"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-4">
                  <button 
                    type="submit" 
                    disabled={loading || !bulkCount}
                    className="w-full py-4 bg-[#1e3a8a] text-white font-black uppercase text-xs tracking-widest hover:bg-blue-800 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : 'Generate Full Timeline'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsBulkModalOpen(false)}
                    className="w-full py-2 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Abort Action
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SyllabusTimeline;
