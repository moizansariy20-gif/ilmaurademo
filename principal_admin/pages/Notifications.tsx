import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Trash, 
  CheckCircle, 
  WarningCircle, 
  Clock, 
  Tag, 
  ChatText, 
  UserPlus, 
  IdentificationCard,
  Plus,
  ArrowRight,
  User,
  Envelope
} from 'phosphor-react';
import { Complaint, Enquiry, TeacherAttendanceRecord } from '../../types';

interface NotificationsProps {
  complaints: Complaint[];
  enquiries: Enquiry[];
  teacherAttendance: TeacherAttendanceRecord[];
  onNavigate: (tab: string) => void;
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'complaint' | 'leave' | 'enquiry' | 'urgent';
  timestamp: string;
  link: string;
}

const Notifications: React.FC<NotificationsProps> = ({ complaints, enquiries, teacherAttendance, onNavigate }) => {
  const [filter, setFilter] = useState<'all' | 'complaint' | 'leave' | 'enquiry'>('all');

  const notifications = useMemo(() => {
    const list: AppNotification[] = [];

    // Complaints
    complaints.forEach(c => {
      if (c.status === 'Open') {
        list.push({
          id: `complaint-${c.id}`,
          title: 'New Complaint',
          message: `${c.title} - ${c.description.substring(0, 50)}${c.description.length > 50 ? '...' : ''}`,
          type: 'complaint',
          timestamp: c.createdAt?._seconds ? new Date(c.createdAt._seconds * 1000).toISOString() : new Date().toISOString(),
          link: 'complaints'
        });
      }
    });

    // Enquiries
    enquiries.forEach(e => {
      if (e.status === 'New') {
        list.push({
          id: `enquiry-${e.id}`,
          title: 'New Enquiry',
          message: `${e.studentName} is interested in ${e.classInterested}.`,
          type: 'enquiry',
          timestamp: e.createdAt || new Date().toISOString(),
          link: 'enquiries'
        });
      }
    });

    // Leaves
    teacherAttendance.forEach(a => {
      if (a.status === 'Leave') {
        list.push({
          id: `leave-${a.id}`,
          title: 'Teacher on Leave',
          message: `Staff ID ${a.teacherId} is on leave today.`,
          type: 'leave',
          timestamp: new Date().toISOString(), // Attendance records for "today" don't always have timestamps, just date
          link: 'attendance_staff'
        });
      }
    });

    // Sort by timestamp (desc)
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [complaints, enquiries, teacherAttendance]);

  const filteredNotifications = notifications.filter(n => filter === 'all' || n.type === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case 'complaint': return <WarningCircle size={20} className="text-rose-500" weight="bold" />;
      case 'enquiry': return <UserPlus size={20} className="text-blue-500" weight="bold" />;
      case 'leave': return <IdentificationCard size={20} className="text-orange-500" weight="bold" />;
      default: return <Bell size={20} className="text-[#1e3a8a]" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'complaint': return 'bg-rose-50 dark:bg-rose-900/10';
      case 'enquiry': return 'bg-blue-50 dark:bg-blue-900/10';
      case 'leave': return 'bg-orange-50 dark:bg-orange-900/10';
      default: return 'bg-slate-50 dark:bg-[#020617]/10';
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-black text-[#1e3a8a] dark:text-white tracking-tighter italic uppercase">
            Notifications Hub
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-zinc-400 mt-1">
            Real-time management & administrative alerts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 p-1 bg-slate-200 dark:bg-zinc-800 rounded-none border-2 border-slate-300 dark:border-zinc-700">
           {(['all', 'complaint', 'enquiry', 'leave'] as const).map((t) => (
             <button
               key={t}
               onClick={() => setFilter(t)}
               className={`px-4 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-all ${
                 filter === t 
                 ? 'bg-[#1e3a8a] text-white shadow-md shadow-[#1e3a8a]/20' 
                 : 'text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300'
               }`}
             >
               {t}
             </button>
           ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-6 bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none border-l-4 border-l-[#1e3a8a]">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">Total Alerts</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 leading-none">{notifications.length}</p>
        </div>
        <div className="p-6 bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none border-l-4 border-l-rose-600">
          <p className="text-[10px] font-black uppercase tracking-widest text-rose-500/80 font-bold">Complaints</p>
          <p className="text-3xl font-black text-rose-600 mt-1 leading-none">{notifications.filter(n => n.type === 'complaint').length}</p>
        </div>
        <div className="p-6 bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none border-l-4 border-l-blue-600">
          <p className="text-[10px] font-black uppercase tracking-widest text-blue-500/80 font-bold">Enquiries</p>
          <p className="text-3xl font-black text-blue-600 mt-1 leading-none">{notifications.filter(n => n.type === 'enquiry').length}</p>
        </div>
        <div className="p-6 bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none border-l-4 border-l-orange-500">
          <p className="text-[10px] font-black uppercase tracking-widest text-orange-500/80 font-bold">Staff Leaves</p>
          <p className="text-3xl font-black text-orange-600 mt-1 leading-none">{notifications.filter(n => n.type === 'leave').length}</p>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none overflow-hidden min-h-[400px] shadow-sm">
        {filteredNotifications.length > 0 ? (
          <div className="divide-y-2 divide-slate-100 dark:divide-zinc-900">
            {filteredNotifications.map((note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 flex items-start gap-5 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group relative"
              >
                <div className={`w-14 h-14 rounded-none flex items-center justify-center shrink-0 border-2 ${
                  note.type === 'complaint' ? 'bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900/20 shadow-inner' :
                  note.type === 'enquiry' ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/20 shadow-inner' :
                  'bg-orange-50 dark:bg-orange-900/10 border-orange-100 dark:border-orange-900/20 shadow-inner'
                }`}>
                  {getIcon(note.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-black text-lg text-slate-900 dark:text-zinc-100 italic uppercase tracking-tight leading-none group-hover:text-[#1e3a8a] transition-colors">{note.title}</h4>
                    <span className="text-[10px] font-black text-slate-400 dark:text-zinc-600 uppercase tracking-[0.2em]">
                       {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2 font-medium leading-relaxed max-w-2xl">
                    {note.message}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-zinc-900 pt-4">
                    <span className="text-[10px] font-black text-[#1e3a8a] dark:text-blue-400 bg-slate-100 dark:bg-zinc-800 px-2 py-1 rounded-none uppercase tracking-widest">
                      {new Date(note.timestamp).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                    <button 
                      onClick={() => onNavigate(note.link)}
                      className="px-5 py-2 bg-slate-900 dark:bg-zinc-800 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-none hover:bg-[#1e3a8a] transition-all flex items-center gap-2 group/btn"
                    >
                      Process Action <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[450px] text-center p-6 bg-slate-50/50 dark:bg-zinc-900/50">
            <div className="w-20 h-20 bg-white dark:bg-zinc-800 border-2 border-slate-200 dark:border-zinc-700 rounded-none flex items-center justify-center mb-6 shadow-sm rotate-45 group hover:rotate-0 transition-transform duration-500">
              <Bell size={40} className="text-slate-300 -rotate-45 group-hover:rotate-0 transition-transform duration-500" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-zinc-100 italic uppercase tracking-tighter">System Clear</h3>
            <p className="text-xs text-slate-500 dark:text-zinc-500 mt-2 max-w-xs font-black uppercase tracking-widest leading-loose">
              {filter === 'all' 
                ? "No active administration alerts found in the database."
                : `No pending ${filter} records detected.`}
            </p>
            {filter !== 'all' && (
              <button 
                onClick={() => setFilter('all')}
                className="mt-8 px-8 py-3 bg-[#1e3a8a] text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-none hover:bg-slate-900 transition-all shadow-lg shadow-[#1e3a8a]/20"
              >
                RESET HUB FILTERS
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
