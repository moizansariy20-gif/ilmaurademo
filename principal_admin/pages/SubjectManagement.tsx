
import React, { useState, useRef } from 'react';
import {
  Book, Plus, Trash, CircleNotch, BookOpen, FloppyDisk, X, Camera,
  Calculator, Flask, Atom, TestTube, BookBookmark, Scroll, Globe, Palette, MusicNotes, Laptop, Warning
} from 'phosphor-react';
import { deleteSubject } from '../../services/api.ts';
import { Subject } from '../../types.ts';

interface SubjectManagementProps {
  schoolId: string;
  subjects: Subject[];
  classes: any[];
}

// Visual mapping for subjects for a richer UI
const subjectVisuals: { [key: string]: { icon: React.FC<any>, color: string, bgColor: string } } = {
  math: { icon: Calculator, color: 'text-blue-600', bgColor: 'bg-blue-50' },
  science: { icon: Flask, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
  physics: { icon: Atom, color: 'text-indigo-600', bgColor: 'bg-indigo-50' },
  chemistry: { icon: TestTube, color: 'text-violet-600', bgColor: 'bg-violet-50' },
  english: { icon: BookBookmark, color: 'text-rose-600', bgColor: 'bg-rose-50' },
  urdu: { icon: BookBookmark, color: 'text-green-700', bgColor: 'bg-green-50' },
  history: { icon: Scroll, color: 'text-amber-800', bgColor: 'bg-amber-50' },
  geography: { icon: Globe, color: 'text-cyan-600', bgColor: 'bg-cyan-50' },
  art: { icon: Palette, color: 'text-pink-600', bgColor: 'bg-pink-50' },
  music: { icon: MusicNotes, color: 'text-purple-600', bgColor: 'bg-purple-50' },
  computer: { icon: Laptop, color: 'text-slate-700', bgColor: 'bg-slate-200' },
  islam: { icon: BookOpen, color: 'text-teal-700', bgColor: 'bg-teal-50' },
  default: { icon: Book, color: 'text-slate-500', bgColor: 'bg-slate-100' },
};

const getSubjectVisuals = (subjectName: string) => {
  const name = subjectName.toLowerCase();
  for (const key in subjectVisuals) {
    if (name.includes(key)) {
      return subjectVisuals[key];
    }
  }
  return subjectVisuals.default;
};

const SubjectManagement: React.FC<SubjectManagementProps> = ({ schoolId, subjects, classes }) => {
  const [error, setError] = useState<string | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<string | null>(null);

  const handleDeleteSubject = (subjectId: string) => {
    setSubjectToDelete(subjectId);
  };

  const confirmDeleteSubject = async () => {
    if (subjectToDelete) {
      try {
        await deleteSubject(schoolId, subjectToDelete);
        setSubjectToDelete(null);
      } catch (err: any) {
        console.error("Failed to delete subject:", err);
        setError(err.message || "Failed to delete subject. It might be in use.");
        setSubjectToDelete(null);
      }
    }
  };

  return (
    <div className="font-sans text-slate-900 dark:text-white animate-in fade-in duration-300 pb-20 bg-slate-100 min-h-screen p-4 md:p-6">
      
      <div className="w-full max-w-[1920px] mx-auto bg-white dark:bg-[#1e293b] border-2 border-slate-300 shadow-sm flex flex-col min-h-[90vh]">
       
        {/* --- HEADER --- */}
        <div className="bg-[#1e3a8a] text-white p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between border-b-4 border-slate-900">
            <div>
                <h1 className="text-3xl font-black tracking-tight uppercase">Subjects Catalog</h1>
                <div className="flex items-center gap-4 mt-2">
                     <span className="bg-white dark:bg-[#1e293b] text-[#1e3a8a] px-3 py-1 text-xs font-black uppercase tracking-wider border border-slate-900">
                         Curriculum
                     </span>
                </div>
            </div>
        </div>

        {/* --- CONTENT --- */}
        <div className="p-8">

          {error && (
            <div className="mb-8 p-4 bg-rose-50 border-2 border-rose-600 text-rose-700 text-xs font-black uppercase tracking-widest flex items-center justify-between gap-2 shadow-sm">
                <div className="flex items-center gap-2">
                    <Warning size={20} weight="fill"/> {error}
                </div>
                <button onClick={() => setError(null)} className="text-rose-700 hover:text-rose-900">
                    <X size={16} weight="bold"/>
                </button>
            </div>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {subjects.map((sub, index) => {
              const { icon: Icon, color, bgColor } = getSubjectVisuals(sub.name);
              return (
                <div 
                  key={sub.id} 
                  className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] hover:border-[#1e3a8a] transition-all group relative shadow-sm hover:shadow-[4px_4px_0px_#1e3a8a] flex flex-col"
                >
                  {/* Subject Image / Icon */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden border-b-2 border-slate-100 dark:border-[#334155]">
                    {sub.coverImageURL ? (
                        <img src={sub.coverImageURL} alt={sub.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                        <div className={`w-full h-full ${bgColor} flex items-center justify-center`}>
                            <Icon size={48} weight="duotone" className={color}/>
                        </div>
                    )}
                    
                    {/* Delete Overlay */}
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => handleDeleteSubject(sub.id)} 
                            className="bg-white/90 dark:bg-[#1e293b]/90 text-rose-600 p-2 border-2 border-rose-100 hover:bg-rose-600 hover:text-white transition-colors shadow-sm"
                            title="Delete Subject"
                        >
                            <Trash size={16} weight="bold" />
                        </button>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight mb-2">{sub.name}</h3>
                    <div className="mt-auto pt-2 border-t border-slate-100 dark:border-[#334155] flex flex-wrap gap-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Academic Course</span>
                        {sub.classId && (
                            <span className="text-[9px] font-black text-[#1e3a8a] bg-blue-50 px-2 py-0.5 uppercase tracking-widest border border-blue-100">
                                {classes.find(c => c.id === sub.classId)?.name || 'Unknown Class'}
                                {sub.sectionId && ` - SEC ${sub.sectionId}`}
                            </span>
                        )}
                        {!sub.classId && sub.sectionId && (
                            <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 uppercase tracking-widest border border-amber-100">
                                Section {sub.sectionId}
                            </span>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {subjects.length === 0 && (
            <div className="text-center py-20 bg-slate-50 dark:bg-[#0f172a] border-2 border-dashed border-slate-300">
              <BookOpen size={48} className="text-slate-300 mx-auto mb-4" weight="fill"/>
              <h3 className="font-black text-xl text-slate-400 uppercase tracking-widest">No Subjects</h3>
              <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wide">Add a subject from the Add Class page to view it here.</p>
            </div>
          )}
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {subjectToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] max-w-md w-full border-2 border-rose-600 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="bg-rose-600 text-white p-4 flex items-center gap-3">
              <Trash size={24} weight="fill" />
              <h3 className="font-black uppercase tracking-widest">Delete Subject</h3>
            </div>
            <div className="p-6">
              <p className="text-slate-700 dark:text-slate-200 font-bold mb-6">
                Are you sure you want to delete this subject? This will remove the subject from the entire school and cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button 
                  onClick={() => setSubjectToDelete(null)}
                  className="px-6 py-2 bg-slate-100 text-slate-600 dark:text-slate-300 font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteSubject}
                  className="px-6 py-2 bg-rose-600 text-white font-black uppercase tracking-widest text-xs hover:bg-rose-700 transition-colors flex items-center gap-2"
                >
                  <Trash size={16} weight="bold" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectManagement;
