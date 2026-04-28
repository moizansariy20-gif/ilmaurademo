
import React, { useState, useEffect, useRef } from 'react';
import { 
    Broadcast, Megaphone, PaperPlaneRight, Trash, CalendarBlank, ArrowsClockwise, Image as ImageIcon, VideoCamera, X
} from 'phosphor-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { postAnnouncement, subscribeToAnnouncementsBySchool, deleteAnnouncement, postToFacebook } from '../../services/api.ts';
import { uploadFileToSupabase } from '../../services/supabase.ts';
import { School } from '../../types.ts';

interface Notice {
    id: string;
    message: string;
    target: string; // 'All', 'Teachers', 'Students'
    date: string;
}

const NoticesManagement: React.FC<{ schoolId: string, classes: any[], school?: School }> = ({ schoolId, classes, school }) => {
    const [endDate, setEndDate] = useState('');
    const [notices, setNotices] = useState<any[]>([]);
    const [heading, setHeading] = useState('');
    const [message, setMessage] = useState('');
    const [targetGroup, setTargetGroup] = useState('All');
    const [isPosting, setIsPosting] = useState(false);
    const [isPopup, setIsPopup] = useState(false);
    const [postToFb, setPostToFb] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [activeTab, setActiveTab] = useState<'compose' | 'print'>('compose');
    const [printHeading, setPrintHeading] = useState('');
    const [printContent, setPrintContent] = useState('');
    const [printQuantity, setPrintQuantity] = useState(1);
    const printRef = useRef<HTMLDivElement>(null);

    const fbConfig = school?.socialMediaConfig?.facebook;

    const handleThermalPrint = () => {
        if (!printContent.trim() && !printHeading.trim()) {
            alert("Please enter notice content to print.");
            return;
        }

        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const copies = Array.from({ length: printQuantity }).map(() => `
            <div class="ticket">
                <div class="header">
                    <h2>${school?.name || 'OFFICIAL NOTICE'}</h2>
                    <p>${new Date().toLocaleString()}</p>
                </div>
                
                <div class="content">
                    <h3 class="heading">${printHeading.toUpperCase()}</h3>
                    <div class="body">${printContent}</div>
                </div>

                <div class="footer">
                    <p>*************************</p>
                    <p>THANK YOU</p>
                    <p style="font-size: 7pt; margin-top: 5px;">Powered by ${school?.name || 'EduControl'}</p>
                </div>
            </div>
        `).join('');

        printWindow.document.write(`
            <html>
                <head>
                    <title>Print Notice</title>
                    <style>
                        body { 
                            margin: 0; 
                            padding: 0; 
                            font-family: 'Courier New', Courier, monospace; 
                            background: white;
                        }
                        .ticket {
                            width: 80mm; /* Standard Thermal Paper Width */
                            padding: 8mm;
                            margin: 0 auto;
                            border: 2px solid black;
                            page-break-after: always;
                            box-sizing: border-box;
                        }
                        .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid black; padding-bottom: 8px; }
                        .header h2 { margin: 0; font-size: 20pt; font-weight: 900; }
                        .header p { margin: 4px 0; font-size: 11pt; font-weight: bold; }
                        
                        .content { margin-bottom: 20px; text-align: center; }
                        .heading { 
                            text-align: center; 
                            font-size: 18pt; 
                            font-weight: 900; 
                            margin: 15px 0;
                            border-bottom: 1px solid black;
                            padding-bottom: 5px;
                            display: inline-block;
                            width: 100%;
                        }
                        .body { font-size: 13pt; line-height: 1.5; white-space: pre-wrap; font-weight: bold; text-align: center; }
                        
                        .footer { text-align: center; font-size: 11pt; margin-top: 20px; border-top: 1px dashed black; padding-top: 10px; }
                        
                        @media print {
                            @page { margin: 0; size: auto; }
                            body { -webkit-print-color-adjust: exact; }
                        }
                    </style>
                </head>
                <body>
                    ${copies}
                    <script>
                        window.onload = function() {
                            window.print();
                            window.onafterprint = function() { window.close(); };
                        };
                    </script>
                </body>
            </html>
        `);

        printWindow.document.close();
    };

    useEffect(() => {
        if (!schoolId) return;
        const unsub = subscribeToAnnouncementsBySchool(schoolId, (data) => {
            setNotices(data);
        });
        return () => unsub();
    }, [schoolId]);

    const handlePost = async () => {
        if(!message.trim() && !heading.trim()) return;
        setIsPosting(true);
        
        try {
            // Find classId if targetGroup is a class name
            const selectedClass = classes.find(c => c.name === targetGroup);
            const classId = selectedClass ? selectedClass.id : null; // null for all

            const combinedContent = `
                <h1 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 1rem; color: #1e3a8a; text-transform: uppercase;">${heading}</h1>
                <div>${message}</div>
            `;

            await postAnnouncement(schoolId, {
                content: combinedContent,
                classId: classId,
                teacher_id: null,
                is_popup: isPopup,
                media_url: null,
                media_type: null,
                start_date: startDate || null,
                end_date: endDate || null
            });

            // Post to Facebook if selected and configured
            if (postToFb && fbConfig) {
                try {
                    // Strip HTML tags for Facebook post
                    const plainTextMessage = message.replace(/<[^>]+>/g, '');
                    const fbMessage = `${heading}\n\n${plainTextMessage}`;
                    await postToFacebook(fbConfig.pageId, fbConfig.accessToken, fbMessage);
                } catch (fbErr) {
                    console.error("Failed to post to Facebook:", fbErr);
                    alert("Notice saved, but failed to post to Facebook.");
                }
            }
            
            setHeading('');
            setMessage('');
            setIsPopup(false);
            setPostToFb(false);
            setStartDate('');
            setEndDate('');
        } catch (err) {
            console.error("Failed to post notice:", err);
            alert("Failed to post notice.");
        } finally {
            setIsPosting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this notice?")) return;
        try {
            await deleteAnnouncement(id);
        } catch (err) {
            console.error("Failed to delete notice:", err);
            alert("Failed to delete notice.");
        }
    };

    return (
        <div className="font-sans text-slate-900 dark:text-white animate-in fade-in duration-300 pb-20 bg-slate-100 min-h-screen p-4 md:p-6">
            <div className="w-full max-w-[1920px] mx-auto bg-white dark:bg-[#1e293b] border-2 border-slate-300 shadow-sm flex flex-col min-h-[90vh]">
                
                {/* Header */}
                <div className="bg-[#1e3a8a] text-white p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between border-b-4 border-slate-900">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight uppercase">Digital Noticeboard</h1>
                        <div className="flex items-center gap-4 mt-2">
                             <span className="bg-white dark:bg-[#1e293b] text-[#1e3a8a] px-3 py-1 text-xs font-black uppercase tracking-wider border border-slate-900">Announcements</span>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex items-center gap-2 mt-4 md:mt-0">
                        <button 
                            onClick={() => setActiveTab('compose')}
                            className={`px-6 py-2 text-xs font-black uppercase tracking-widest border-2 transition-all ${activeTab === 'compose' ? 'bg-white text-[#1e3a8a] border-white' : 'bg-transparent text-white border-white/30 hover:border-white'}`}
                        >
                            Digital Broadcast
                        </button>
                        <button 
                            onClick={() => setActiveTab('print')}
                            className={`px-6 py-2 text-xs font-black uppercase tracking-widest border-2 transition-all ${activeTab === 'print' ? 'bg-white text-[#1e3a8a] border-white' : 'bg-transparent text-white border-white/30 hover:border-white'}`}
                        >
                            Thermal Print
                        </button>
                    </div>
                </div>

                {activeTab === 'compose' ? (
                    <div className="p-8 grid grid-cols-1 xl:grid-cols-4 gap-8 bg-slate-50 dark:bg-[#0f172a] min-h-[600px]">
                        
                        {/* Left: Compose */}
                        <div className="xl:col-span-1">
                            <div className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] p-6 sticky top-6 shadow-sm">
                                 <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 mb-6">
                                    <Megaphone size={20} weight="fill" className="text-rose-600"/> Compose Alert
                                 </h3>
                                 
                                 <div className="space-y-4">
                                     <div>
                                         <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">Target Audience</label>
                                         <select value={targetGroup} onChange={e => setTargetGroup(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-200 dark:border-[#1e293b] font-bold outline-none text-sm uppercase">
                                             <option value="All">Everyone (Global)</option>
                                             <option value="Teachers">Faculty Only</option>
                                             <option value="Students">Students Only</option>
                                             {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                         </select>
                                     </div>
                                     
                                     <div>
                                         <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">Notice Heading</label>
                                         <input 
                                            type="text"
                                            value={heading}
                                            onChange={e => setHeading(e.target.value)}
                                            placeholder="ENTER HEADING..."
                                            className="w-full p-3 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-200 dark:border-[#1e293b] font-black outline-none text-sm uppercase tracking-tight"
                                         />
                                     </div>
                                     
                                     <div>
                                         <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">Notice Content</label>
                                         <div className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] min-h-[250px]">
                                             <ReactQuill 
                                                 theme="snow"
                                                 value={message}
                                                 onChange={setMessage}
                                                 placeholder="TYPE ANNOUNCEMENT BODY..."
                                                 className="h-full"
                                                 modules={{
                                                     toolbar: [
                                                         ['bold', 'italic', 'underline', 'strike'],
                                                         [{ 'color': [] }, { 'background': [] }],
                                                         [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                                         [{ 'align': [] }],
                                                         ['link', 'image'],
                                                         ['clean']
                                                     ],
                                                 }}
                                             />
                                         </div>
                                     </div>

                                     <div className="flex items-center gap-2">
                                         <input 
                                             type="checkbox" 
                                             id="isPopup" 
                                             checked={isPopup} 
                                             onChange={(e) => setIsPopup(e.target.checked)}
                                             className="w-4 h-4 text-[#1e3a8a] border-slate-300 rounded focus:ring-[#1e3a8a]"
                                         />
                                         <label htmlFor="isPopup" className="text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                                             Show as Popup Notification
                                         </label>
                                     </div>

                                     {fbConfig && (
                                         <div className="flex items-center gap-2">
                                             <input 
                                                 type="checkbox" 
                                                 id="postToFb" 
                                                 checked={postToFb} 
                                                 onChange={(e) => setPostToFb(e.target.checked)}
                                                 className="w-4 h-4 text-[#1877F2] border-slate-300 rounded focus:ring-[#1877F2]"
                                             />
                                             <label htmlFor="postToFb" className="text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1">
                                                 Post to Facebook Page <span className="text-[10px] text-slate-400 font-normal">({fbConfig.pageName})</span>
                                             </label>
                                         </div>
                                     )}

                                     {isPopup && (
                                         <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-200 dark:border-[#1e293b] shadow-inner">
                                             <div>
                                                 <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">Start Date</label>
                                                 <input 
                                                     type="date" 
                                                     value={startDate}
                                                     onChange={e => setStartDate(e.target.value)}
                                                     className="w-full p-2 bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] font-bold outline-none text-xs"
                                                 />
                                             </div>
                                             <div>
                                                 <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">End Date</label>
                                                 <input 
                                                     type="date" 
                                                     value={endDate}
                                                     onChange={e => setEndDate(e.target.value)}
                                                     className="w-full p-2 bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] font-bold outline-none text-xs"
                                                 />
                                             </div>
                                             <p className="col-span-2 text-[9px] text-slate-400 font-bold italic uppercase tracking-tighter">Popup will only be visible to students during this period.</p>
                                         </div>
                                     )}

                                     <button onClick={handlePost} disabled={isPosting} className="w-full py-4 bg-[#1e3a8a] text-white font-black text-xs uppercase tracking-widest hover:bg-[#172554] transition-all flex items-center justify-center gap-2">
                                         <PaperPlaneRight size={18} weight="fill"/> {isPosting ? 'Posting...' : 'Broadcast Now'}
                                     </button>
                                 </div>
                            </div>
                        </div>

                        {/* Middle: Live Preview */}
                        <div className="xl:col-span-2">
                            <div className="sticky top-6">
                                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 mb-6">
                                    <Broadcast size={20} weight="fill" className="text-blue-600"/> Live Preview
                                </h3>
                                
                                <div className="bg-slate-200/50 border-4 border-dashed border-slate-300 rounded-[2rem] p-8 min-h-[500px] flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute top-4 left-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Student App View</div>
                                    
                                    {/* Mock Student Dashboard Background */}
                                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                                        <div className="w-full h-full bg-[#1e3a8a]"></div>
                                    </div>

                                    {/* The Notice Modal Preview */}
                                    <div className="w-full max-w-lg bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#1e293b] z-10 animate-in zoom-in-95 duration-300 flex flex-col max-h-[80%]">
                                        <div className="relative flex-1 overflow-y-auto custom-scrollbar">
                                            <div className="p-8 text-center">
                                                <div className="prose prose-slate max-w-none">
                                                    {heading || message ? (
                                                        <div className="text-slate-900 dark:text-white">
                                                            {heading && <h1 className="text-2xl font-black text-[#1e3a8a] mb-4 uppercase tracking-tight">{heading}</h1>}
                                                            <div 
                                                                className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed text-lg text-left"
                                                                dangerouslySetInnerHTML={{ __html: message }}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="text-slate-300 italic text-lg">Your notice will appear here...</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-8 pt-0">
                                            <button 
                                                className="w-full py-5 bg-[#1e3a8a] text-white font-bold text-sm uppercase tracking-widest rounded-xl shadow-lg shadow-blue-900/20"
                                            >
                                                Close Notice
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: History */}
                        <div className="xl:col-span-1">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-6">Active Notices</h3>
                            <div className="space-y-4">
                                {notices.map((n, i) => (
                                    <div key={n.id || i} className="bg-white dark:bg-[#1e293b] border-2 border-slate-200 dark:border-[#1e293b] p-6 flex justify-between items-start group hover:border-[#1e3a8a] transition-all shadow-sm">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 ${!n.classId ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                    {!n.classId ? 'Everyone' : (classes.find(c => c.id === n.classId)?.name || 'Class Specific')}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                                    <CalendarBlank size={12} weight="bold"/> {new Date(n.timestamp).toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-relaxed prose prose-sm max-w-none line-clamp-3 overflow-hidden" dangerouslySetInnerHTML={{ __html: n.content }} />
                                        </div>
                                        <button onClick={() => handleDelete(n.id)} className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-4">
                                            <Trash size={18} weight="bold"/>
                                        </button>
                                    </div>
                                ))}
                                {notices.length === 0 && (
                                    <div className="text-center py-20 text-slate-400 font-black text-sm uppercase tracking-widest">
                                        No active notices
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="p-8 max-w-5xl mx-auto w-full min-h-[600px] animate-in slide-in-from-bottom-4 duration-300">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                            {/* Form */}
                            <div className="bg-white dark:bg-[#1e293b] border-4 border-slate-900 p-8 shadow-[8px_8px_0px_#1e3a8a]">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-12 h-12 bg-[#1e3a8a] text-white flex items-center justify-center border-2 border-slate-900">
                                        <Megaphone size={24} weight="fill" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase">Thermal Print Notice</h3>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">POS Format Ready</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-2">Print Heading</label>
                                        <input 
                                            type="text"
                                            value={printHeading}
                                            onChange={e => setPrintHeading(e.target.value)}
                                            placeholder="E.G. FEE REMINDER, HOLIDAY NOTICE..."
                                            className="w-full p-4 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-900 font-black outline-none text-sm uppercase tracking-tight"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-2">Detailed Message</label>
                                        <textarea 
                                            value={printContent}
                                            onChange={e => setPrintContent(e.target.value)}
                                            rows={6}
                                            placeholder="ENTER NOTICE DETAILS HERE..."
                                            className="w-full p-4 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-900 font-bold outline-none text-sm uppercase tracking-tight resize-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-2">Print Quantity (Copies)</label>
                                        <div className="flex items-center gap-4">
                                            <input 
                                                type="number"
                                                min="1"
                                                max="100"
                                                value={printQuantity}
                                                onChange={e => setPrintQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-32 p-4 bg-slate-50 dark:bg-[#0f172a] border-2 border-slate-900 font-black outline-none text-lg text-center"
                                            />
                                            <p className="text-xs font-bold text-slate-400 italic">Enter how many slips you want to print.</p>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleThermalPrint}
                                        className="w-full py-5 bg-[#1e3a8a] text-white font-black text-xs uppercase tracking-widest hover:bg-[#172554] transition-all flex items-center justify-center gap-3 border-b-4 border-r-4 border-slate-900 active:translate-x-1 active:translate-y-1 active:border-0"
                                    >
                                        <PaperPlaneRight size={20} weight="fill"/> Send to Thermal Printer
                                    </button>
                                </div>
                            </div>

                            {/* POS Preview */}
                            <div className="bg-slate-200 dark:bg-[#020617]/50 p-12 border-4 border-dashed border-slate-300 dark:border-[#1e293b] min-h-[600px] flex items-center justify-center">
                                <div className="w-[320px] bg-white text-black p-8 shadow-2xl font-mono relative border-4 border-black">
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-1 text-[8px] font-black uppercase tracking-widest">POS Preview</div>
                                    
                                    <div className="text-center border-b-2 border-black pb-4 mb-4">
                                        <h2 className="font-black text-2xl uppercase leading-tight">{school?.name || 'OFFICIAL NOTICE'}</h2>
                                        <p className="text-xs font-bold mt-2">{new Date().toLocaleString()}</p>
                                    </div>

                                    <div className="mb-6 text-center">
                                        <h3 className="text-center font-black text-xl border-b border-black mb-4 uppercase tracking-tighter inline-block w-full">
                                            {printHeading || 'HEADING HERE'}
                                        </h3>
                                        <p className="text-sm font-bold leading-relaxed whitespace-pre-wrap uppercase text-center">
                                            {printContent || 'Your detailed notice message will appear in this section exactly how it looks on the thermal paper.'}
                                        </p>
                                    </div>

                                    <div className="text-center text-xs mt-8 pt-4 border-t border-dashed border-black">
                                        <p className="font-bold">*************************</p>
                                        <p className="font-black uppercase">Thank You</p>
                                        <p className="font-bold mt-2 text-[10px]">Powered by {school?.name || 'EduControl'}</p>
                                    </div>

                                    {/* Paper Edge Effect */}
                                    <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-slate-100 to-transparent translate-y-full flex justify-center gap-1">
                                        {Array.from({length: 15}).map((_, i) => (
                                            <div key={i} className="w-4 h-4 bg-white rotate-45 -translate-y-1/2"></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NoticesManagement;
