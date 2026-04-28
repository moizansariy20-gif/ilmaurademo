
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Lock as LockIcon, CheckCircle, Clock, ShieldWarning, CircleNotch, 
  UsersThree, IdentificationBadge, Key, DownloadSimple, 
  Funnel, MagnifyingGlass, FileCsv
} from 'phosphor-react';
import { Staff, School } from '../../types.ts';
import { subscribeToStaff } from '../../services/api.ts';
import * as XLSX from 'xlsx';

interface StaffCredentialsProps {
  schoolId: string;
  school: School; 
}

const StaffCredentials: React.FC<StaffCredentialsProps> = ({ schoolId, school }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToStaff(schoolId, (data) => {
        setStaff(data);
        setLoading(false);
    });
    return () => unsubscribe();
  }, [schoolId]);

  const filteredStaff = useMemo(() => {
    return staff.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.loginId?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'all' 
        ? true 
        : statusFilter === s.auth_status;

      return matchSearch && matchStatus;
    });
  }, [staff, searchTerm, statusFilter]);

  const totalStaff = staff.length;
  const activeCount = staff.filter(s => s.auth_status === 'active').length;
  const pendingCount = staff.length - activeCount;
  const coveragePercent = totalStaff > 0 ? Math.round((activeCount / totalStaff) * 100) : 0;

  const handleExport = () => {
      const data = filteredStaff.map(s => ({
          'Staff Name': s.name,
          'Designation': s.designation,
          'Login ID': s.loginId,
          'Auth Status': s.auth_status,
          'School ID': school.schoolCode || schoolId.slice(0, 8)
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Staff Credentials");
      XLSX.writeFile(wb, `Staff_Credentials_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handlePrintGuides = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let cardsHtml = '';
    filteredStaff.forEach(s => {
      cardsHtml += '<div style="border: 2px solid #1e3a8a; padding: 20px; margin-bottom: 20px; page-break-inside: avoid;">';
      cardsHtml += '<div style="display: flex; justify-content: space-between;">';
      cardsHtml += '<div><h1 style="color: #1e3a8a; margin: 0; text-transform: uppercase;">' + school.name + '</h1><p style="font-size: 10px; color: #666;">STAFF PORTAL ACCESS GUIDE</p></div>';
      cardsHtml += '<div style="width: 60px; height: 60px; border: 2px solid #1e3a8a; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #ccc;">' + s.name[0] + '</div>';
      cardsHtml += '</div>';
      cardsHtml += '<div style="margin: 20px 0;">';
      cardsHtml += '<p><strong>STAFF NAME:</strong> ' + s.name + '</p>';
      cardsHtml += '<p><strong>DESIGNATION:</strong> ' + s.designation + '</p>';
      cardsHtml += '</div>';
      cardsHtml += '<div style="display: flex; gap: 10px; margin-bottom: 20px;">';
      cardsHtml += '<div style="flex: 1; border: 1px solid #1e3a8a; padding: 10px;"><small>SCHOOL ID</small><br/><strong>' + (school.schoolCode || schoolId.slice(0, 8)) + '</strong></div>';
      cardsHtml += '<div style="flex: 1; border: 1px solid #1e3a8a; padding: 10px;"><small>LOGIN ID</small><br/><strong>' + s.loginId + '</strong></div>';
      cardsHtml += '</div>';
      cardsHtml += '<div><p><strong>URL:</strong> ' + window.location.host + '</p></div>';
      cardsHtml += '</div>';
    });

    printWindow.document.write('<html><head><title>Staff Login Guides</title></head><body style="font-family: sans-serif;">' + cardsHtml + '<script>window.print();</script></body></html>');
    printWindow.document.close();
  };

  return (
    <div className="font-sans text-slate-900 dark:text-white pb-20 bg-slate-100 min-h-screen p-4 md:p-6">
      <div className="w-full max-w-[1920px] mx-auto bg-white dark:bg-[#1e293b] border-2 border-slate-300 shadow-sm flex flex-col min-h-[90vh]">
        <div className="bg-[#1e3a8a] text-white p-6 flex flex-col md:flex-row md:items-center justify-between border-b-4 border-slate-900">
            <div>
                <h1 className="text-3xl font-black uppercase tracking-tight">Staff App Logins</h1>
                <p className="text-xs font-bold opacity-70 mt-1 uppercase">System Registry Credentials</p>
            </div>
            <div className="flex gap-2 mt-4 md:mt-0">
               <div className="text-right"><p className="text-sm font-bold">Encrypted • Registry</p></div>
               <div className="w-10 h-10 border-2 border-white/20 flex items-center justify-center bg-white/10"><LockIcon size={20} weight="fill"/></div>
            </div>
        </div>

        <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-blue-900 shadow-sm flex flex-col justify-between h-32 relative transition-all">
                    <span className="text-xs font-black text-blue-900 uppercase tracking-widest">Registered Staff</span>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white">{totalStaff}</h3>
                </div>
                <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-emerald-600 shadow-sm flex flex-col justify-between h-32 relative transition-all">
                    <span className="text-xs font-black text-emerald-700 uppercase tracking-widest">Active Accounts</span>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white">{activeCount}</h3>
                </div>
                <div className="bg-white dark:bg-[#1e293b] p-6 border-2 border-amber-500 shadow-sm flex flex-col justify-between h-32 relative transition-all">
                    <span className="text-xs font-black text-amber-700 uppercase tracking-widest">Pending Activation</span>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white">{pendingCount}</h3>
                </div>
            </div>

            <div className="bg-white dark:bg-[#1e293b] border-2 border-[#1e3a8a] shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 bg-[#1e3a8a] flex flex-col md:flex-row justify-between items-center gap-4">
                    <h3 className="text-sm font-black text-white uppercase tracking-wide flex items-center gap-2"><Key size={18} weight="fill"/> Credentials Manager</h3>
                    <div className="flex gap-2 w-full md:w-auto">
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="bg-white p-2 text-slate-900 font-bold text-xs uppercase w-40 outline-none">
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="pending">Pending</option>
                        </select>
                        <input type="text" placeholder="SEARCH..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-white p-2 text-slate-900 font-bold text-xs uppercase w-64 outline-none"/>
                        <button onClick={() => setShowExportModal(true)} className="bg-white text-[#1e3a8a] px-4 py-2 font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-colors flex items-center gap-2">
                            <DownloadSimple size={14} weight="fill"/> Export
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200 dark:border-[#1e293b] text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                                <th className="px-6 py-3">Staff Member</th>
                                <th className="px-6 py-3 text-center">School ID</th>
                                <th className="px-6 py-3 text-center">Login ID</th>
                                <th className="px-6 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {loading ? (
                                <tr><td colSpan={4} className="px-6 py-20 text-center"><CircleNotch size={32} className="animate-spin text-[#1e3a8a] mx-auto"/></td></tr>
                            ) : filteredStaff.map((s) => (
                                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                                    <td className="px-6 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-400 font-black text-xs uppercase">{s.name[0]}</div>
                                            <div>
                                                <p className="font-bold text-sm">{s.name}</p>
                                                <p className="text-[10px] uppercase opacity-50">{s.designation}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                        <span className="text-[10px] font-black bg-slate-100 px-2 py-1 border border-slate-200 uppercase">{school.schoolCode || schoolId.slice(0, 8)}</span>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                        <span className="text-[10px] font-black text-[#1e3a8a] bg-blue-50 px-2 py-1 border border-blue-100 uppercase">{s.loginId}</span>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                         <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest border ${s.auth_status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                                             {s.auth_status === 'active' ? 'Active' : 'Pending'}
                                         </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>

      {showExportModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowExportModal(false)}></div>
              <div className="bg-white dark:bg-[#1e293b] w-full max-w-sm border-4 border-slate-800 p-0 relative z-10 shadow-2xl animate-in zoom-in-95">
                  <div className="bg-[#1e3a8a] text-white p-6 flex justify-between items-center border-b-4 border-black">
                      <h3 className="text-xl font-black uppercase tracking-tight">Export</h3>
                      <button onClick={() => setShowExportModal(false)} className="text-white opacity-50 hover:opacity-100">×</button>
                  </div>
                  <div className="p-8 grid grid-cols-2 gap-4">
                      <button onClick={handleExport} className="flex flex-col items-center p-6 bg-emerald-50 border-2 border-emerald-600 uppercase text-[10px] font-black"><FileCsv size={24} className="mb-2"/>Excel</button>
                      <button onClick={handlePrintGuides} className="flex flex-col items-center p-6 bg-blue-50 border-2 border-blue-600 uppercase text-[10px] font-black"><IdentificationBadge size={24} className="mb-2"/>Guides</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default StaffCredentials;
