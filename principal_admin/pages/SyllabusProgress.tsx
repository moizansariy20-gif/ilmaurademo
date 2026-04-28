
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChartPieSlice, GraduationCap, Books, WarningCircle, 
  CaretRight, ArrowsClockwise, SquaresFour, ListBullets,
  ArrowRight, ChartLineUp, Target, CheckCircle
} from 'phosphor-react';
import { Subject, Class, SyllabusChapter } from '../../types.ts';
import { subscribeToAllSyllabusChapters } from '../../services/api.ts';
import { motion } from 'motion/react';

interface SyllabusProgressProps {
  schoolId: string;
  subjects: Subject[];
  classes: Class[];
}

interface SyllabusClassMetric {
  id: string;
  name: string;
  section?: string;
  metrics: {
    id: string;
    name: string;
    total: number;
    completed: number;
    percentage: number;
  }[];
  averageProgress: number;
}

const SyllabusProgress: React.FC<SyllabusProgressProps> = ({ schoolId, subjects, classes }) => {
  const [allChapters, setAllChapters] = useState<SyllabusChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterClassId, setFilterClassId] = useState<string>('All');

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToAllSyllabusChapters(schoolId, (data) => {
      setAllChapters(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [schoolId]);

  const progressData = useMemo<SyllabusClassMetric[]>(() => {
    const classMap = new Map<string, SyllabusClassMetric>();
    
    classes.forEach(cls => {
      // Subjects that have classId matching OR subjects that are in the class's assignments
      const classSubjects = subjects.filter(s => {
        const isDirectlyLinked = s.classId === cls.id;
        const isAssigned = cls.subjectAssignments && Object.keys(cls.subjectAssignments).includes(s.id);
        return isDirectlyLinked || isAssigned;
      });

      const subjectMetrics = classSubjects.map(sub => {
        const subChapters = allChapters.filter(c => c.subjectId === sub.id);
        const total = subChapters.length;
        const completed = subChapters.filter(c => c.isCompleted).length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        return {
          id: sub.id,
          name: sub.name,
          total,
          completed,
          percentage
        };
      });

      if (subjectMetrics.length > 0) {
        classMap.set(cls.id, {
          id: cls.id,
          name: cls.name,
          section: cls.section,
          metrics: subjectMetrics,
          averageProgress: Math.round(subjectMetrics.reduce((acc, m) => acc + m.percentage, 0) / subjectMetrics.length)
        });
      }
    });

    return Array.from(classMap.values());
  }, [classes, subjects, allChapters]);

  const filteredData = useMemo(() => {
    if (filterClassId === 'All') return progressData;
    return progressData.filter(d => d.id === filterClassId);
  }, [progressData, filterClassId]);

  const globalStats = useMemo(() => {
    const totalChapters = allChapters.length;
    const completedChapters = allChapters.filter(c => c.isCompleted).length;
    const percentage = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;
    
    return {
      totalChapters,
      completedChapters,
      percentage,
      countSubjects: subjects.length
    };
  }, [allChapters, subjects]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
            <ChartLineUp size={36} weight="fill" className="text-[#1e3a8a]" />
            Syllabus Progress Tracker
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Real-time completion monitoring of all academic subjects across classes.</p>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => window.location.reload()} className="p-3 border-2 border-slate-200 dark:border-[#1e293b] text-slate-400 hover:text-[#1e3a8a] transition-all bg-white dark:bg-[#1e293b] shadow-sm"><ArrowsClockwise size={20} weight="bold" /></button>
        </div>
      </div>

      {/* Global Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-slate-200 dark:border-[#1e293b]">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Overall Completion</p>
           <div className="flex items-end gap-2 mt-2">
              <p className="text-3xl font-black text-[#1e3a8a] dark:text-blue-400 italic leading-none">{globalStats.percentage}%</p>
              <div className="flex-1 h-3 bg-slate-100 dark:bg-[#020617] overflow-hidden mb-1">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${globalStats.percentage}%` }}
                    className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                 />
              </div>
           </div>
        </div>
        <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-slate-200 dark:border-[#1e293b] text-center">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Modules</p>
           <p className="text-3xl font-black text-slate-900 dark:text-white">{globalStats.totalChapters}</p>
        </div>
        <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-slate-200 dark:border-[#1e293b] text-center">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
           <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{globalStats.completedChapters}</p>
        </div>
        <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-slate-200 dark:border-[#1e293b] text-center">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tracked Subjects</p>
           <p className="text-3xl font-black text-slate-900 dark:text-white">{globalStats.countSubjects}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] p-4 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Display Filter:</span>
            <select 
              value={filterClassId}
              onChange={(e) => setFilterClassId(e.target.value)}
              className="px-4 py-1.5 border-2 border-slate-200 dark:border-[#1e293b] bg-white dark:bg-[#020617] text-xs font-black uppercase outline-none focus:border-[#1e3a8a]"
            >
              <option value="All">All Classes</option>
              {progressData.map(d => (
                <option key={d.id} value={d.id}>{d.name} {d.section ? `- ${d.section}` : ''}</option>
              ))}
            </select>
         </div>
         <div className="flex bg-slate-100 dark:bg-[#020617] p-0.5 border border-slate-200 dark:border-[#1e293b]">
             <button className="px-3 py-1 text-[9px] font-black uppercase tracking-widest bg-white dark:bg-[#1e293b] text-[#1e3a8a] shadow-sm">Grid View</button>
             <button disabled className="px-3 py-1 text-[9px] font-black uppercase tracking-widest text-slate-400 opacity-50 cursor-not-allowed">List View</button>
         </div>
      </div>

      {loading ? (
        <div className="p-20 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-[#1e3a8a] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Aggregating Academic Data...</p>
        </div>
      ) : filteredData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredData.map(clsData => (
            <div key={clsData.id} className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] flex flex-col group overflow-hidden">
               <div className="p-4 bg-slate-50 dark:bg-[#020617]/50 border-b-2 border-slate-100 dark:border-[#1e293b] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#1e3a8a] text-white flex items-center justify-center font-black text-lg">
                      {clsData.name[0]}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 dark:text-white uppercase tracking-tight">{clsData.name} {clsData.section ? `- ${clsData.section}` : ''}</p>
                      <p className="text-[10px] font-black text-[#1e3a8a] dark:text-blue-400 uppercase tracking-widest italic">{clsData.metrics.length} Active Subjects</p>
                    </div>
                  </div>
                  <div className="text-right">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg progress</p>
                     <p className="text-xl font-black text-slate-900 dark:text-white leading-none">{clsData.averageProgress}%</p>
                  </div>
               </div>

               <div className="p-4 flex-1 space-y-4">
                  {clsData.metrics.map(metric => (
                    <div key={metric.id} className="space-y-2">
                       <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-2">
                            <Books size={14} className="text-slate-300" />
                            {metric.name}
                          </p>
                          <span className="text-[10px] font-black text-[#1e3a8a] dark:text-blue-400 uppercase tracking-widest">
                            {metric.completed}/{metric.total} Unit
                          </span>
                       </div>
                       <div className="h-6 bg-slate-100 dark:bg-[#020617] border-2 border-white dark:border-[#334155] p-0.5 relative flex items-center overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.percentage}%` }}
                            className={`h-full relative z-10 ${
                              metric.percentage < 30 ? 'bg-rose-500' :
                              metric.percentage < 70 ? 'bg-amber-500' :
                              'bg-emerald-500'
                            }`}
                          />
                          <p className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-slate-500 z-20 mix-blend-overlay">
                             COMPLETION {metric.percentage}%
                          </p>
                       </div>
                    </div>
                  ))}
               </div>
               
               <div className="p-3 bg-slate-50 dark:bg-[#020617]/50 border-t border-slate-100 dark:border-[#1e293b] text-center">
                  <button className="text-[9px] font-black text-[#1e3a8a] dark:text-blue-400 uppercase tracking-widest flex items-center justify-center gap-2 mx-auto hover:gap-4 transition-all pb-1 border-b italic">
                    Open Detailed Drilldown <ArrowRight size={12} weight="bold" />
                  </button>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-20 text-center">
            <WarningCircle size={48} className="mx-auto text-slate-100 mb-4" />
            <p className="text-sm font-black text-slate-400 uppercase tracking-widest italic">No tracking data available for selected classes</p>
        </div>
      )}
    </div>
  );
};

export default SyllabusProgress;
