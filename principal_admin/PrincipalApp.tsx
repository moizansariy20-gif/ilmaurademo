
import React, { useState, useEffect, useRef, useMemo, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home01Icon,
  DashboardSquare01Icon
} from 'hugeicons-react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { 
  subscribeToSchoolDetails, 
  subscribeToTeachers, 
  subscribeToStudents, 
  subscribeToClasses, 
  subscribeToAttendanceByDate, 
  subscribeToSubjects, 
  subscribeToResources, 
  subscribeToFeeLedger, 
  subscribeToExpenses,
  subscribeToEnquiries,
  subscribeToTeacherAttendanceByDate,
  subscribeToAnnouncementsBySchool,
  subscribeToDashboardStats,
  updateSchoolFirestore,
  submitPlanRequest
} from '../services/api.ts';
import { 
  SquaresFour,
  ChalkboardTeacher,
  Student,
  Chalkboard,
  Books,
  CalendarCheck,
  Clock,
  CurrencyDollar,
  IdentificationCard,
  Gear,
  SignOut,
  List,
  MagnifyingGlass,
  Bell,
  CaretDown,
  CaretUp,
  Palette,
  Receipt,
  CreditCard,
  ChartPieSlice,
  Table,
  Sliders,
  UserPlus,
  AddressBook,
  Megaphone,
  UserList,
  Circle,
  Funnel,
  FolderOpen,
  FileText,
  Printer,
  PencilSimple,
  Key,
  ListChecks,
  Wallet,
  ArrowsClockwise,
  WarningCircle,
  PlusCircle,
  Broadcast,
  Sparkle,
  GraduationCap,
  Exam,
  TrendUp,
  ShieldCheck,
  Lifebuoy,
  Info,
  ArrowRight,
  ChartLineUp,
  Calendar,
  Users,
  ShareNetwork,
  VideoCamera,
  Plus,
  HandPointing,
  QrCode,
  Scan,
  Lightning,
  Sun,
  Moon,
  ArrowsOut,
  Lock as LockIcon,
  CheckCircle
} from 'phosphor-react';
// Lazy load sub-pages for performance
const TeacherAvailability = lazy(() => import('./pages/TeacherAvailability.tsx'));
const PeriodEngagement = lazy(() => import('./pages/PeriodEngagement.tsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.tsx'));
const TeacherManagement = lazy(() => import('./pages/TeacherManagement.tsx'));
const StudentManagement = lazy(() => import('./pages/StudentManagement.tsx'));
const FeeManagement = lazy(() => import('./pages/FeeManagement.tsx').then(m => ({ default: m.FeeManagement })));
const FeeGeneration = lazy(() => import('./pages/FeeGeneration.tsx').then(m => ({ default: m.FeeGeneration })));
const SchoolBranding = lazy(() => import('./pages/SchoolBranding.tsx'));
const ClassManagement = lazy(() => import('./pages/ClassManagement.tsx'));
const ClassDetails = lazy(() => import('./pages/ClassDetails.tsx'));
const AddClass = lazy(() => import('./pages/AddClass.tsx'));
const AttendanceManagement = lazy(() => import('./pages/AttendanceManagement.tsx'));
const TimetableManagement = lazy(() => import('./pages/TimetableManagement.tsx'));
const SubjectManagement = lazy(() => import('./pages/SubjectManagement.tsx'));
const CollectFee = lazy(() => import('./pages/CollectFee.tsx'));
const DueFees = lazy(() => import('./pages/DueFees.tsx'));
const PaidFees = lazy(() => import('./pages/PaidFees.tsx'));
const PartialFees = lazy(() => import('./pages/PartialFees.tsx'));
const ProfilePage = lazy(() => import('./pages/Profile.tsx'));
const IdCardManagement = lazy(() => import('./pages/IdCardManagement.tsx'));
const ManualAttendance = lazy(() => import('./pages/ManualAttendance.tsx'));
const QRAttendance = lazy(() => import('./pages/QRAttendance.tsx'));
const FaceAttendance = lazy(() => import('./pages/FaceAttendance.tsx'));
const EnquiryManagement = lazy(() => import('./pages/EnquiryManagement.tsx'));
const StudentDocuments = lazy(() => import('./pages/StudentDocuments.tsx'));
const TeacherDocuments = lazy(() => import('./pages/TeacherDocuments.tsx'));
const TeacherCredentials = lazy(() => import('./pages/TeacherCredentials.tsx'));
const AppCredentials = lazy(() => import('./pages/AppCredentials.tsx'));
const ExpenseManagement = lazy(() => import('./pages/ExpenseManagement.tsx'));
const TeacherAttendance = lazy(() => import('./pages/TeacherAttendance.tsx'));
const ComplaintsManagement = lazy(() => import('./pages/ComplaintsManagement.tsx'));
const NoticesManagement = lazy(() => import('./pages/NoticesManagement.tsx'));
const CommunicationCenter = lazy(() => import('./pages/CommunicationCenter.tsx'));
const AIReports = lazy(() => import('./pages/AIReports.tsx'));
const BulkChallanPrinting = lazy(() => import('./pages/BulkChallanPrinting.tsx'));
const CourseManagement = lazy(() => import('./pages/CourseManagement.tsx'));
const SyllabusTimeline = lazy(() => import('./pages/SyllabusTimeline.tsx'));
const SyllabusProgress = lazy(() => import('./pages/SyllabusProgress.tsx'));
const OtherStaffManagement = lazy(() => import('./pages/OtherStaffManagement.tsx'));
const PayrollManagement = lazy(() => import('./pages/PayrollManagement.tsx'));
const ActivityLogPage = lazy(() => import('./pages/ActivityLog.tsx'));
const StaffAccessPage = lazy(() => import('./pages/StaffAccess.tsx'));
const StaffCredentials = lazy(() => import('./pages/StaffCredentials.tsx'));
const HelpSupport = lazy(() => import('./pages/HelpSupport.tsx'));
const SystemInfo = lazy(() => import('./pages/SystemInfo.tsx'));
const StudentPromotion = lazy(() => import('./pages/StudentPromotion.tsx'));
const ParentManagement = lazy(() => import('./pages/ParentManagement.tsx'));
const SocialMediaManagement = lazy(() => import('./pages/SocialMediaManagement.tsx'));
const CCTVCameras = lazy(() => import('./pages/CCTVCameras.tsx'));
const StudentImagesGallery = lazy(() => import('./pages/StudentImagesGallery.tsx'));
const MyTools = lazy(() => import('./pages/MyTools.tsx'));
const NotificationsPage = lazy(() => import('./pages/Notifications.tsx'));

import { AttendanceRecord, FeeTransaction, Complaint } from '../types.ts';
import PrincipalSkeleton from './components/PrincipalSkeleton.tsx';
import CustomCursor from '../src/components/CustomCursor.tsx';
import { usePermissions } from '../hooks/usePermissions.ts';
import { subscribeToComplaints } from '../services/api.ts';

interface PrincipalAppProps {
  profile: any;
  onLogout: () => void;
  onClearSchoolId?: () => void;
}

const PrincipalApp: React.FC<PrincipalAppProps> = ({ profile: initialProfile, onLogout, onClearSchoolId }) => {
  const [profile, setProfile] = useState(initialProfile);
  
  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  const { canView } = usePermissions(profile);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine active tab from URL path
  const activeTab = location.pathname.replace(/^\//, '') || 'dashboard';

  const [expandedMenus, setExpandedMenus] = useState<string[]>([]); 
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [school, setSchool] = useState<any>(null);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [todaysAttendance, setTodaysAttendance] = useState<AttendanceRecord[]>([]);
  const [todaysTeacherAttendance, setTodaysTeacherAttendance] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ledger, setLedger] = useState<FeeTransaction[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<any>(null);
  
  // GLOBAL SEARCH STATE
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [isCustomCursorEnabled, setIsCustomCursorEnabled] = useState(false);

  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [lockedFeatureName, setLockedFeatureName] = useState('');

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const teacherMap = useMemo(() => {
    const map = new Map();
    teachers.forEach(t => map.set(t.id, t));
    return map;
  }, [teachers]);

  // --- DATA PROCESSING FOR KPI CARDS (OPTIMIZED) ---
  const presentStudents = useMemo(() => {
    if (dashboardSummary?.count_present_today !== undefined) {
      return dashboardSummary.count_present_today;
    }
    return todaysAttendance.filter(rec => rec.status === 'Present').length;
  }, [todaysAttendance, dashboardSummary]);

  const totalStudentsCount = useMemo(() => {
    return dashboardSummary?.count_students ?? students.length;
  }, [students, dashboardSummary]);

  const attendanceRate = totalStudentsCount > 0 ? Math.round((presentStudents / totalStudentsCount) * 100) : 0;
  
  const staffPresent = useMemo(() => {
    if (dashboardSummary?.count_staff_present_today !== undefined) {
      return dashboardSummary.count_staff_present_today;
    }
    return todaysTeacherAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
  }, [todaysTeacherAttendance, dashboardSummary]);

  const totalStaff = useMemo(() => dashboardSummary?.count_staff ?? teachers.length, [dashboardSummary, teachers]);
  const staffAbsent = totalStaff - staffPresent;

  const financialStats = useMemo(() => {
    // If we have aggregated stats from server, use them
    if (dashboardSummary?.total_collectible !== undefined) {
      return {
        totalCollectible: dashboardSummary.total_collectible,
        totalCollected: dashboardSummary.total_collected,
        totalPending: dashboardSummary.total_pending,
        todaysExpenses: dashboardSummary.todays_expenses
      };
    }

    let totalCollectible = 0;
    let totalCollected = 0;
    
    students.forEach(student => {
        const classFee = school?.feeConfig?.classFees?.[student.classId] || 0;
        totalCollectible += classFee;
        if (student.feeStatus === 'Paid') {
            totalCollected += classFee;
        }
    });

    const totalPending = totalCollectible - totalCollected;
    const todaysExpenses = expenses
        .filter(exp => exp.date === new Date().toISOString().split('T')[0])
        .reduce((acc, exp) => acc + (exp.amount || 0), 0);

    return { totalCollectible, totalCollected, totalPending, todaysExpenses };
  }, [students, school?.feeConfig, expenses, dashboardSummary]);

  const allNotifications = useMemo(() => {
    const list: any[] = [];

    // Complaints
    complaints.forEach(c => {
      if (c.status === 'Open') {
        list.push({
          id: `complaint-${c.id}`,
          title: 'New Complaint',
          message: `${c.title} - ${c.description}`,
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
          message: `${e.studentName} interested in ${e.classInterested}.`,
          type: 'enquiry',
          timestamp: e.createdAt || new Date().toISOString(),
          link: 'enquiries'
        });
      }
    });

    // Leaves
    todaysTeacherAttendance.forEach(a => {
      if (a.status === 'Leave') {
        const teacher = teacherMap.get(a.teacherId);
        list.push({
          id: `leave-${a.id}`,
          title: 'Teacher on Leave',
          message: `${teacher?.name || a.teacherId} is on leave today.`,
          type: 'leave',
          timestamp: new Date().toISOString(),
          link: 'attendance_staff'
        });
      }
    });

    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [complaints, enquiries, todaysTeacherAttendance, teacherMap]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    if (isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationsOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Clear search when switching tabs
  useEffect(() => {
    setSearchTerm('');
  }, [location.pathname]);

    const [isSchoolLoaded, setIsSchoolLoaded] = useState(false);
    const [isTeachersLoaded, setIsTeachersLoaded] = useState(false);
    const [isStudentsLoaded, setIsStudentsLoaded] = useState(false);
    const [isClassesLoaded, setIsClassesLoaded] = useState(false);
    const [isAttendanceLoaded, setIsAttendanceLoaded] = useState(false);
    const [isTeacherAttendanceLoaded, setIsTeacherAttendanceLoaded] = useState(false);
    const [isExpensesLoaded, setIsExpensesLoaded] = useState(false);
    const [isLedgerLoaded, setIsLedgerLoaded] = useState(false);
    const [isEnquiriesLoaded, setIsEnquiriesLoaded] = useState(false);

    // Check if all critical data is loaded
    useEffect(() => {
        if (
            isSchoolLoaded && 
            isTeachersLoaded && 
            isStudentsLoaded && 
            isClassesLoaded &&
            isAttendanceLoaded &&
            isTeacherAttendanceLoaded &&
            isExpensesLoaded &&
            isLedgerLoaded &&
            isEnquiriesLoaded
        ) {
            setLoading(false);
        }
    }, [
        isSchoolLoaded, isTeachersLoaded, isStudentsLoaded, isClassesLoaded,
        isAttendanceLoaded, isTeacherAttendanceLoaded, isExpensesLoaded, isLedgerLoaded, isEnquiriesLoaded
    ]);

    useEffect(() => {
    if (!profile?.schoolId) {
      setLoading(false);
      setError("No school context found. Please log in again.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setIsSchoolLoaded(false);
    setIsTeachersLoaded(false);
    setIsStudentsLoaded(false);
    setIsClassesLoaded(false);
    setIsAttendanceLoaded(false);
    setIsTeacherAttendanceLoaded(false);
    setIsExpensesLoaded(false);
    setIsLedgerLoaded(false);
    setIsEnquiriesLoaded(false);

    // Safety Timeout: If data doesn't load in 45 seconds, show error
    const timeout = setTimeout(() => {
      console.warn("PrincipalApp: Data fetch timeout reached (45s).");
      setError("The portal is taking longer than expected to load. This might be due to a slow connection or a system issue. Please try again.");
      setLoading(false);
    }, 45000);

    const today = new Date().toISOString().split('T')[0];
    
    const handleSchoolData = async (d: any) => {
      setSchool(d); 
      setIsSchoolLoaded(true);
      clearTimeout(timeout);
      
      // If the principal logs in successfully, their email is verified. 
      // Update the school status to 'Active' so they aren't blocked at the School ID check.
      if (d.status === 'pending' && profile?.role === 'principal') {
          try {
              await updateSchoolFirestore(d.id, { status: 'Active' });
              console.log("EduControl: School status activated successfully after verified login.");
          } catch (e) {
              console.error("EduControl: Failed to activate school status.", e);
          }
      }
    };

    const handleSchoolError = (e: any) => {
      console.error("PrincipalApp: School Details Error:", e);
      if (e?.message?.includes('Failed to fetch')) {
          setError("CRITICAL ERROR: Failed to connect to Supabase. Your SUPABASE_ANON_KEY in services/supabase.ts is invalid (it looks like a Stripe key, not a Supabase JWT). Please update it with the correct Anon Key from your Supabase Project Settings > API.");
      } else {
          setError("Failed to load school details. Your session might have expired or the school ID is invalid.");
      }
      setLoading(false);
      clearTimeout(timeout);
    };

    const unsubs = [
      subscribeToSchoolDetails(profile.schoolId, handleSchoolData, handleSchoolError),
      subscribeToTeachers(profile.schoolId, (data) => { setTeachers(data); setIsTeachersLoaded(true); }, (e: any) => { console.error("Teachers Error:", e); setIsTeachersLoaded(true); }),
      subscribeToStudents(profile.schoolId, (data) => { setStudents(data); setIsStudentsLoaded(true); }, (e: any) => { console.error("Students Error:", e); setIsStudentsLoaded(true); }, '*', 1500), // Limit initial student load for speed
      subscribeToClasses(profile.schoolId, (data) => { setClasses(data); setIsClassesLoaded(true); }, (e: any) => { console.error("Classes Error:", e); setIsClassesLoaded(true); }),
      subscribeToSubjects(profile.schoolId, setSubjects, (e: any) => console.error("Subjects Error:", e)),
      subscribeToResources(profile.schoolId, setResources, (e: any) => console.error("Resources Error:", e)),
      subscribeToAttendanceByDate(profile.schoolId, today, (data) => { setTodaysAttendance(data); setIsAttendanceLoaded(true); }, (e: any) => { console.error("Attendance Error:", e); setIsAttendanceLoaded(true); }),
      subscribeToTeacherAttendanceByDate(profile.schoolId, today, (data) => { setTodaysTeacherAttendance(data); setIsTeacherAttendanceLoaded(true); }, (e: any) => { console.error("Teacher Attendance Error:", e); setIsTeacherAttendanceLoaded(true); }),
      subscribeToFeeLedger(profile.schoolId, (data) => { 
        setLedger(data); 
        setIsLedgerLoaded(true); 
      }, (e: any) => { 
        console.error("Ledger subscription error:", e); 
        setIsLedgerLoaded(true); 
      }, 500), // Limit initial ledger load (Current Year / Recent data)
      subscribeToExpenses(profile.schoolId, (data) => { setExpenses(data); setIsExpensesLoaded(true); }, (e: any) => { console.error("Expenses Error:", e); setIsExpensesLoaded(true); }),
      subscribeToEnquiries(profile.schoolId, (data) => { setEnquiries(data); setIsEnquiriesLoaded(true); }, (e: any) => { console.error("Enquiries Error:", e); setIsEnquiriesLoaded(true); }),
      subscribeToComplaints(profile.schoolId, (data) => setComplaints(data), console.error),
      subscribeToDashboardStats(profile.schoolId, (data) => setDashboardSummary(data)),
    ];

    const refreshData = () => {
        setRefreshKey(prev => prev + 1);
    };
    
    (window as any).refreshPrincipalData = refreshData;
    
    return () => {
      unsubs.forEach(unsub => unsub());
      clearTimeout(timeout);
    };
  }, [profile?.schoolId, refreshKey]); // Only re-run if schoolId or refreshKey changes

  if (error) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0f172a] p-6 text-center">
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4">
          <WarningCircle size={32} weight="fill" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Portal Access Error</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-md mb-6">{error}</p>
        <div className="flex gap-3">
          <button 
            onClick={() => { setError(null); setRefreshKey(prev => prev + 1); }} 
            className="px-6 py-2 bg-[#1e3a8a] text-white font-bold rounded-md hover:bg-[#172554] transition-colors flex items-center gap-2"
          >
            <ArrowsClockwise size={18} /> Retry
          </button>
          <button 
            onClick={() => {
              if (onClearSchoolId) onClearSchoolId();
              onLogout();
            }} 
            className="px-6 py-2 bg-white dark:bg-[#1e293b] border border-slate-300 text-slate-700 dark:text-slate-200 font-bold rounded-md hover:bg-slate-50 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  const todaysBirthdayStudentsCount = useMemo(() => {
    if (dashboardSummary?.count_birthdays !== undefined) {
      return dashboardSummary.count_birthdays;
    }
    const todayStr = new Date().toISOString().slice(5, 10); // MM-DD
    return students.filter(s => {
        const dob = s.dob || s.customData?.dob;
        return dob && dob.endsWith(todayStr);
    }).length;
  }, [students, dashboardSummary]);

  const openComplaintsCount = useMemo(() => dashboardSummary?.count_complaints ?? complaints.filter(c => c.status === 'Open').length, [dashboardSummary, complaints]);

  const isPlanFree = useMemo(() => {
    if (school?.plan === 'paid') return false;
    if (school?.plan === 'trial' && school.trialStartDate) {
      const startDate = new Date(school.trialStartDate).getTime();
      const now = new Date().getTime();
      const fiveDaysInMs = 5 * 24 * 60 * 60 * 1000;
      if (now - startDate < fiveDaysInMs) return false;
    }
    return true;
  }, [school?.plan, school?.trialStartDate]);

  if (loading || !school) return <PrincipalSkeleton />;

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) ? prev.filter(id => id !== menuId) : [...prev, menuId]
    );
  };

  const isFeatureLocked = (id: string) => {
    if (!isPlanFree) return false;
    
    // Allowed IDs for Free Plan (as requested by user)
    const allowedIds = [
      'dashboard',
      'students_directory', 'students_admissions', 'students_form_builder',
      'teachers_directory', 'teachers_add',
      'subjects',
      'classes', 'classes/add', 'academics_timetable',
      'attendance_manual', 'attendance_staff',
      'fees', 'fees_dashboard', 'fees_students', 'fees_collect', 'fees_due', 'fees_ledger', 'fees_structure', 'fees_bulk_print',
      'teachers_other_staff', 'teachers_add_staff', 'teachers_payroll',
      'expenses', 'expenses_daily', 'expenses_recurring',
      'enquiries',
      'activity_log',
      'help_support',
      'settings', 'settings_design' // Design Center is partly allowed, handled internally
    ];

    const parentIdsWithAllowedChildren = [
      'students', 'teachers', 'academics', 'classes', 'attendance', 
      'hr_payroll', 'expenses', 'settings', 'fees'
    ];
    
    if (parentIdsWithAllowedChildren.includes(id)) return false; 

    return !allowedIds.includes(id);
  };

  const setActiveTab = (tab: string, label?: string) => {
    if (isFeatureLocked(tab)) {
      setLockedFeatureName(label || tab);
      setShowUpgradePrompt(true);
      return;
    }
    navigate(`/${tab}`);
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const toggleCustomCursor = () => {
    setIsCustomCursorEnabled(!isCustomCursorEnabled);
  };

  // SOLID ICONS CONFIGURATION (Font Awesome Style)
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: <SquaresFour size={20} weight="regular" /> },
    { 
      id: 'students', 
      label: 'Students', 
      icon: <Student size={20} weight="regular" />,
      children: [
        { id: 'students_directory', label: 'Student Register', icon: <AddressBook size={16} weight="regular" /> },
        { id: 'students_admissions', label: 'New Admissions', icon: <UserPlus size={16} weight="regular" /> },
        { id: 'students_form_builder', label: 'Form Builder', icon: <ListChecks size={16} weight="regular" /> },
        { id: 'students_credentials', label: 'App Logins', icon: <Key size={16} weight="regular" /> },
        { id: 'students_forms', label: 'Printable Forms', icon: <FileText size={16} weight="regular" /> },
        { id: 'students_idcards', label: 'Identity Cards', icon: <IdentificationCard size={16} weight="regular" /> },
        { id: 'students_gallery', label: 'Student Photos', icon: <Palette size={16} weight="regular" /> },
        { id: 'students_documents', label: 'Documents', icon: <FolderOpen size={16} weight="regular" /> },
        { id: 'students_promotion', label: 'Promote Students', icon: <ArrowRight size={16} weight="regular" /> }
      ]
    },
    { 
      id: 'parents', 
      label: 'Parents', 
      icon: <Users size={20} weight="regular" />,
      children: [
        { id: 'parents_directory', label: 'Parent Register', icon: <AddressBook size={16} weight="regular" /> },
        { id: 'parents_communication', label: 'Communication', icon: <Broadcast size={16} weight="regular" /> },
        { id: 'parents_settings', label: 'Matching Settings', icon: <Gear size={16} weight="regular" /> },
      ]
    },
    { 
      id: 'teachers', 
      label: 'Teachers', 
      icon: <ChalkboardTeacher size={20} weight="regular" />,
      children: [
        { id: 'teachers_directory', label: 'Teacher Register', icon: <AddressBook size={16} weight="regular" /> },
        { id: 'teachers_add', label: 'Add Teacher', icon: <UserPlus size={16} weight="regular" /> },
        { id: 'teachers_credentials', label: 'App Logins', icon: <Key size={16} weight="regular" /> },
      ]
    },
    { 
      id: 'academics', 
      label: 'Academics', 
      icon: <GraduationCap size={20} weight="regular" />,
      children: [
        { id: 'academics_courses', label: 'Course Management', icon: <GraduationCap size={16} weight="regular" /> },
        { id: 'academics_timeline', label: 'Curriculum Timeline', icon: <Calendar size={16} weight="regular" /> },
        { id: 'academics_progress', label: 'Syllabus Progress', icon: <ChartLineUp size={16} weight="regular" /> },
        { id: 'subjects', label: 'Subjects', icon: <Books size={16} weight="regular" /> },
        { id: 'academics_exams', label: 'Exams & Results', icon: <Exam size={16} weight="regular" /> }
      ]
    },
    { 
      id: 'classes', 
      label: 'Classes', 
      icon: <Chalkboard size={20} weight="regular" />,
      children: [
        { id: 'classes', label: 'All Classes', icon: <Chalkboard size={16} weight="regular" /> },
        { id: 'classes/add', label: 'Add Class', icon: <Plus size={16} weight="regular" /> },
        { id: 'academics_timetable', label: 'Timetable', icon: <Clock size={16} weight="regular" /> },
        { id: 'teacher_availability', label: 'Teacher Availability', icon: <Clock size={16} weight="regular" /> },
        { id: 'period_engagement', label: 'Period Engagement', icon: <ListChecks size={16} weight="regular" /> }
      ]
    },
    { 
      id: 'attendance', 
      label: 'Attendance', 
      icon: <CalendarCheck size={20} weight="regular" />,
      children: [
        { id: 'attendance_manual', label: 'Manual Entry', icon: <HandPointing size={16} weight="regular" /> },
        { id: 'attendance_qr', label: 'QR/Barcode Scanner', icon: <QrCode size={16} weight="regular" /> },
        { id: 'attendance_face', label: 'Face Recognition', icon: <Scan size={16} weight="regular" /> },
        { id: 'attendance_staff', label: 'Staff Attendance', icon: <UserList size={16} weight="regular" /> },
      ]
    },
    { 
      id: 'fees', 
      label: 'Finance', 
      icon: <CurrencyDollar size={20} weight="regular" />,
      children: [
        { id: 'fees_dashboard', label: 'Fee Dashboard', icon: <ChartPieSlice size={16} weight="regular" /> },
        { id: 'fees_generate', label: 'Fee Generation', icon: <PlusCircle size={16} weight="regular" /> },
        { id: 'fees_collect', label: 'Collect Fee', icon: <Wallet size={16} weight="regular" /> },
        { id: 'fees_paid', label: 'Paid Fees', icon: <CheckCircle size={16} weight="regular" /> },
        { id: 'fees_bulk_print', label: 'Bulk Challan Print', icon: <Printer size={16} weight="regular" /> },
        { id: 'fees_partial', label: 'Partial Fees', icon: <ArrowsClockwise size={16} weight="regular" /> },
        { id: 'fees_due', label: 'Due Fees', icon: <WarningCircle size={16} weight="regular" /> },
        { id: 'fees_ledger', label: 'Ledger', icon: <Table size={16} weight="regular" /> },
        { id: 'fees_structure', label: 'Fee Structure', icon: <Sliders size={16} weight="regular" /> }
      ]
    },
    {
      id: 'hr_payroll',
      label: 'HR & Payroll',
      icon: <Wallet size={20} weight="regular" />,
      children: [
        { id: 'teachers_other_staff', label: 'Staff Register', icon: <UserList size={16} weight="regular" /> },
        { id: 'teachers_add_staff', label: 'Add Other Staff', icon: <UserPlus size={16} weight="regular" /> },
        { id: 'teachers_payroll', label: 'Salary Management', icon: <Wallet size={16} weight="regular" /> },
        { id: 'staff_credentials', label: 'Staff App Logins', icon: <LockIcon size={16} weight="regular" /> },
        { id: 'staff_access', label: 'Staff Access', icon: <ShieldCheck size={16} weight="regular" /> },
        { id: 'teachers_documents', label: 'Staff Documents', icon: <FolderOpen size={16} weight="regular" /> }
      ]
    },
    { 
      id: 'expenses', 
      label: 'Expenses', 
      icon: <Wallet size={20} weight="regular" />,
      children: [
        { id: 'expenses_daily', label: 'Daily Log', icon: <Receipt size={16} weight="regular" /> },
        { id: 'expenses_recurring', label: 'Recurring', icon: <ArrowsClockwise size={16} weight="regular" /> }
      ]
    },
    { id: 'enquiries', label: 'Inquiries', icon: <Funnel size={20} weight="regular" /> },
    { id: 'communication', label: 'Communication', icon: <Broadcast size={20} weight="regular" /> },
    { id: 'social_media', label: 'Social Media', icon: <ShareNetwork size={20} weight="regular" /> },
    ...(canView('cctv') ? [{ id: 'cctv_cameras', label: 'CCTV Cameras', icon: <VideoCamera size={20} weight="regular" /> }] : []),
    { id: 'notices', label: 'Notice Board', icon: <Broadcast size={20} weight="regular" /> },
    { id: 'complaints', label: 'Complaints', icon: <WarningCircle size={20} weight="regular" /> },
    { id: 'ai_reports', label: 'AI Reports', icon: <Sparkle size={20} weight="regular" /> },
    { id: 'activity_log', label: 'Activity Log', icon: <Clock size={20} weight="regular" /> },
    { id: 'help_support', label: 'Help & Support', icon: <Lifebuoy size={20} weight="regular" /> },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: <Gear size={20} weight="regular" />,
      children: [
        { id: 'settings_design', label: 'Design Center', icon: <Palette size={16} weight="regular" /> }
      ]
    },
  ];
  
  const renderContent = () => {
    return (
      <Suspense fallback={<div className="flex items-center justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e3a8a]"></div></div>}>
        <Routes>
          <Route path="/dashboard" element={
            <Dashboard 
              school={school} 
              teachers={teachers} 
              students={students} 
              classes={classes} 
              todaysAttendance={todaysAttendance}
              todaysTeacherAttendance={todaysTeacherAttendance}
              expenses={expenses}
              enquiries={enquiries}
              announcements={announcements}
              ledger={ledger}
              dashboardSummary={dashboardSummary}
              onNavigate={setActiveTab}
            />
          } />

          <Route path="/tools" element={
            <MyTools 
              onNavigate={setActiveTab}
            />
          } />
          
          <Route path="/teacher_availability" element={<TeacherAvailability schoolId={profile.schoolId} school={school} teachers={teachers} classes={classes} subjects={subjects} />} />
          <Route path="/period_engagement" element={<PeriodEngagement schoolId={profile.schoolId} school={school} teachers={teachers} classes={classes} subjects={subjects} />} />
          
          {/* Breakdown of Students */}
          <Route path="/students_directory" element={<StudentManagement profile={profile} schoolId={profile.schoolId} students={students} classes={classes} school={school} ledger={ledger} searchTerm={searchTerm} view="directory" onNavigate={setActiveTab} onRefresh={() => (window as any).refreshPrincipalData?.()} />} />
          <Route path="/students_admissions" element={<StudentManagement profile={profile} schoolId={profile.schoolId} students={students} classes={classes} school={school} ledger={ledger} searchTerm={searchTerm} view="admissions" onNavigate={setActiveTab} onRefresh={() => (window as any).refreshPrincipalData?.()} />} />
          <Route path="/parents_directory" element={<ParentManagement profile={profile} schoolId={profile.schoolId} school={school} classes={classes} onNavigate={setActiveTab} />} />
          <Route path="/parents_communication" element={<CommunicationCenter schoolId={profile.schoolId} students={students} classes={classes} school={school} />} />
          <Route path="/parents_settings" element={<ParentManagement profile={profile} schoolId={profile.schoolId} school={school} classes={classes} initialShowConfig={true} onNavigate={setActiveTab} />} />
          <Route path="/students_form_builder" element={<StudentManagement profile={profile} schoolId={profile.schoolId} students={students} classes={classes} school={school} ledger={ledger} searchTerm={searchTerm} view="form_builder" onNavigate={setActiveTab} onRefresh={() => (window as any).refreshPrincipalData?.()} />} />
          <Route path="/students_credentials" element={<AppCredentials schoolId={profile.schoolId} students={students} classes={classes} school={school} />} />
          <Route path="/students_forms" element={<StudentManagement profile={profile} schoolId={profile.schoolId} students={students} classes={classes} school={school} ledger={ledger} searchTerm={searchTerm} view="forms" onNavigate={setActiveTab} onRefresh={() => (window as any).refreshPrincipalData?.()} />} />
          <Route path="/students_idcards" element={<IdCardManagement schoolId={profile.schoolId} students={students} classes={classes} school={school} onRefresh={() => (window as any).refreshPrincipalData?.()} />} />
          <Route path="/students_gallery" element={<StudentImagesGallery schoolId={profile.schoolId} students={students} classes={classes} school={school} profile={profile} onRefresh={() => (window as any).refreshPrincipalData?.()} onNavigate={setActiveTab} />} />
          <Route path="/students_documents" element={<StudentDocuments schoolId={profile.schoolId} students={students} classes={classes} />} />
          <Route path="/students_promotion" element={<StudentPromotion schoolId={profile.schoolId} classes={classes} students={students} />} />

          {/* Breakdown of Teachers */}
          <Route path="/teachers_directory" element={<TeacherManagement profile={profile} school={school} schoolId={profile.schoolId} teachers={teachers} searchTerm={searchTerm} view="directory" onNavigate={setActiveTab} />} />
          <Route path="/teachers_credentials" element={<TeacherCredentials schoolId={profile.schoolId} teachers={teachers} school={school} />} />
          <Route path="/teachers_add" element={<TeacherManagement profile={profile} school={school} schoolId={profile.schoolId} teachers={teachers} searchTerm={searchTerm} view="hiring" onNavigate={setActiveTab} />} />
          <Route path="/teachers_other_staff" element={<OtherStaffManagement schoolId={profile.schoolId} view="directory" />} />
          <Route path="/teachers_add_staff" element={<OtherStaffManagement schoolId={profile.schoolId} view="add" />} />
          <Route path="/teachers_payroll" element={<PayrollManagement schoolId={profile.schoolId} />} />
          <Route path="/teachers_documents" element={<TeacherDocuments schoolId={profile.schoolId} teachers={teachers} />} />

          {/* New Enquiry Page */}
          <Route path="/enquiries" element={<EnquiryManagement schoolId={profile.schoolId} classes={classes} />} />
          
          {/* New Pages */}
          <Route path="/complaints" element={<ComplaintsManagement schoolId={profile.schoolId} profile={profile} onNavigate={setActiveTab} />} />
          <Route path="/notices" element={<NoticesManagement schoolId={profile.schoolId} classes={classes} school={school} />} />
          <Route path="/communication" element={<CommunicationCenter schoolId={profile.schoolId} students={students} classes={classes} school={school} />} />
          <Route path="/social_media" element={<SocialMediaManagement school={school} onUpdate={() => {}} />} />
          <Route path="/cctv_cameras" element={<CCTVCameras schoolId={profile.schoolId} profile={profile} />} />
          <Route path="/ai_reports" element={<AIReports 
                                      schoolId={profile.schoolId} 
                                      school={school} 
                                      students={students} 
                                      teachers={teachers} 
                                      classes={classes} 
                                      ledger={ledger} 
                                      expenses={expenses} 
                                    />} />
          <Route path="/activity_log" element={<ActivityLogPage schoolId={profile.schoolId} profile={profile} onNavigate={setActiveTab} />} />
          <Route path="/staff_access" element={<StaffAccessPage schoolId={profile.schoolId} principalProfile={profile} school={school} />} />
          <Route path="/staff_credentials" element={<StaffCredentials schoolId={profile.schoolId} school={school} />} />

          <Route path="/classes" element={<ClassManagement schoolId={profile.schoolId} classes={classes} teachers={teachers} students={students} subjects={subjects} profile={profile} onNavigate={setActiveTab} />} />
          <Route path="/classes/:classId" element={<ClassDetails />} />
          <Route path="/classes/add" element={<AddClass schoolId={profile.schoolId} classes={classes} teachers={teachers} subjects={subjects} students={students} />} />
          <Route path="/classes/edit" element={<AddClass schoolId={profile.schoolId} classes={classes} teachers={teachers} subjects={subjects} students={students} />} />
          <Route path="/subjects" element={<SubjectManagement schoolId={profile.schoolId} subjects={subjects} classes={classes} />} />
          <Route path="/academics_courses" element={<CourseManagement schoolId={profile.schoolId} subjects={subjects} classes={classes} teachers={teachers} />} />
          <Route path="/academics_timeline" element={<SyllabusTimeline schoolId={profile.schoolId} subjects={subjects} classes={classes} />} />
          <Route path="/academics_progress" element={<SyllabusProgress schoolId={profile.schoolId} subjects={subjects} classes={classes} />} />
          <Route path="/attendance" element={<AttendanceManagement schoolId={profile.schoolId} students={students} classes={classes} profile={profile} teachers={teachers} onNavigate={setActiveTab} />} />
          <Route path="/attendance_manual" element={<ManualAttendance schoolId={profile.schoolId} students={students} classes={classes} profile={profile} teachers={teachers} />} />
          <Route path="/attendance_qr" element={<QRAttendance schoolId={profile.schoolId} students={students} classes={classes} profile={profile} />} />
          <Route path="/attendance_face" element={<FaceAttendance schoolId={profile.schoolId} students={students} classes={classes} profile={profile} />} />
          <Route path="/attendance_staff" element={<TeacherAttendance schoolId={profile.schoolId} teachers={teachers} school={school} />} />

          {/* Academics Sub-pages */}
          <Route path="/academics_timetable" element={<TimetableManagement school={school} schoolId={profile.schoolId} classes={classes} teachers={teachers} subjects={subjects} />} />
          <Route path="/academics_exams" element={<div className="p-12 text-center bg-white dark:bg-[#1e293b] border-2 border-slate-300">
                                    <Exam size={64} className="mx-auto text-slate-300 mb-4" />
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase">Exam Management</h2>
                                    <p className="text-slate-500 dark:text-slate-400 mt-2">This module is being prepared for your school.</p>
                                  </div>} />
          
          {/* Breakdown of Fees */}
          <Route path="/fees_dashboard" element={<FeeManagement profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} view="fees-dashboard" />} />
          <Route path="/fees_generate" element={<FeeGeneration profile={profile} schoolId={profile.schoolId} classes={classes} currentStudents={students} feeSettings={school.feeConfig} onNavigate={setActiveTab} />} />
          <Route path="/fees_collect" element={<CollectFee profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} />} />
          <Route path="/fees_paid" element={<PaidFees profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} />} />
          <Route path="/fees_bulk_print" element={<BulkChallanPrinting students={students} classes={classes} school={school} ledger={ledger} />} />
          <Route path="/fees_partial" element={<PartialFees profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} />} />
          <Route path="/fees_due" element={<DueFees profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} />} />
          <Route path="/fees_ledger" element={<FeeManagement profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} view="ledger" />} />
          <Route path="/fees_structure" element={<FeeManagement profile={profile} students={students} classes={classes} schoolId={profile.schoolId} school={school} ledger={ledger} view="config" />} />

          {/* EXPENSES (Split) */}
          <Route path="/expenses_daily" element={<ExpenseManagement profile={profile} schoolId={profile.schoolId} view="log" />} />
          <Route path="/expenses_recurring" element={<ExpenseManagement profile={profile} schoolId={profile.schoolId} view="recurring" />} />

          {/* Breakdown of School Settings */}
          <Route path="/settings_design" element={<SchoolBranding school={school} />} />
          <Route path="/help_support" element={<HelpSupport profile={profile} />} />
          
          <Route path="/notifications" element={<NotificationsPage complaints={complaints} enquiries={enquiries} teacherAttendance={todaysTeacherAttendance} onNavigate={setActiveTab} />} />
          
          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 overflow-hidden font-sans text-slate-900 dark:text-zinc-100">
        {/* Upgrade Prompt Modal */}
        <AnimatePresence>
            {showUpgradePrompt && (
              <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowUpgradePrompt(false)}
                  className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  className="relative w-full max-w-md bg-white dark:bg-[#020617] rounded-xl p-8 shadow-2xl border border-slate-200 dark:border-[#334155] text-center"
                >
                  <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center mx-auto mb-6 text-blue-600 dark:text-blue-400">
                    <LockIcon size={40} weight="fill" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Locked Feature</h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-8">
                    The <span className="font-bold text-blue-600">"{lockedFeatureName}"</span> module is only available in the <span className="font-bold">Paid Plan</span>. Upgrade today to unlock full institution power!
                  </p>
                  
                  <div className="flex flex-col gap-3">
                    <a 
                      href={`https://wa.me/92311383837?text=${encodeURIComponent(`Hello, I'd like to upgrade my school (${school.name}) to the Paid Plan. My School ID is: ${school.schoolCode}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        submitPlanRequest(school.id, school.name, 'upgrade');
                      }}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 no-underline"
                    >
                      <Sparkle size={20} weight="fill" /> Upgrade to Paid Plan
                    </a>

                    <a 
                      href={`https://wa.me/92311383837?text=${encodeURIComponent(`Hello, I want to start my 5 Days FREE TRIAL for my school (${school.name}). My School ID is: ${school.schoolCode}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        submitPlanRequest(school.id, school.name, 'trial');
                      }}
                      className="w-full py-3 bg-slate-100 dark:bg-[#1e293b] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all flex flex-col items-center justify-center no-underline"
                    >
                      <span className="text-sm">Activate 5 Days Free Trial</span>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 uppercase tracking-widest font-black mt-0.5">Contact Support</span>
                    </a>

                    <button 
                      onClick={() => setShowUpgradePrompt(false)}
                      className="w-full py-4 text-slate-500 font-bold hover:text-slate-800 transition-colors"
                    >
                      Maybe Later
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
        </AnimatePresence>

        {isSidebarOpen && window.innerWidth < 1280 && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] animate-in fade-in duration-300" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Minimal Software Sidebar */}
      <aside className={`fixed xl:static inset-y-0 left-0 z-[210] flex flex-col bg-slate-950 dark:bg-black border-r border-slate-200 dark:border-zinc-800 transition-all duration-300 ease-in-out overflow-hidden ${isSidebarOpen ? 'w-[260px] translate-x-0 shadow-2xl xl:shadow-none' : 'w-0 -translate-x-full xl:w-[72px] xl:translate-x-0'}`}>
        <div className="h-16 flex items-center px-4 shrink-0 border-b border-slate-200 dark:border-zinc-800">
          <div className="w-8 h-8 flex items-center justify-center shrink-0 rounded-md overflow-hidden bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-sm">
            {school.logoURL ? (
              <img src={school.logoURL} className="w-full h-full object-contain p-1" alt="School Logo" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-slate-900 dark:text-zinc-100 text-sm">{school.name[0]}</div>
            )}
          </div>
          {(isSidebarOpen || window.innerWidth < 1280) && (
             <div className="ml-3 min-w-0 animate-in fade-in slide-in-from-left-2 duration-300">
               <p className="text-sm font-bold text-white truncate">{school.name}</p>
               <p className="text-[8px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em] leading-none mt-0.5">ERP Software</p>
             </div>
          )}
        </div>
        
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map(item => {
            // Only Principal can see Staff Access
            if (item.id === 'staff_access' && profile.role !== 'principal') return null;

            if (item.children) {
              const isExpanded = expandedMenus.includes(item.id);
              const isActiveParent = item.children.some(child => child.id === activeTab);
              const showSubMenu = isExpanded && (isSidebarOpen || window.innerWidth < 1280);
              
              return (
                <div key={item.id} className="space-y-0.5">
                  <button 
                    onClick={() => { toggleMenu(item.id); if(!isExpanded && !isSidebarOpen) setSidebarOpen(true); }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-all group ${isActiveParent ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`shrink-0 ${isActiveParent ? 'text-white' : 'text-slate-500 dark:text-zinc-400 group-hover:text-slate-900 dark:group-hover:text-zinc-100'}`}>
                        {item.icon}
                      </div>
                      {(isSidebarOpen || window.innerWidth < 1280) && (
                        <span className="text-sm font-semibold flex items-center gap-2">
                          {item.label}
                          {isFeatureLocked(item.id) && <LockIcon size={12} weight="fill" className="text-amber-500" />}
                        </span>
                      )}
                    </div>
                    {(isSidebarOpen || window.innerWidth < 1280) && (
                      <div className={`transition-transform duration-200 ${isActiveParent ? 'text-white' : 'text-slate-500 dark:text-zinc-400'} ${isExpanded ? 'rotate-180' : ''}`}>
                        <CaretDown size={14} weight="bold"/>
                      </div>
                    )}
                  </button>
                  
                  {/* Nested Items */}
                  <div className={`overflow-hidden transition-all duration-200 ease-in-out ${showSubMenu ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="ml-8 space-y-0.5 mt-0.5 border-l border-slate-200 dark:border-zinc-700 pl-2">
                      {item.children.map(child => (
                        <button
                          key={child.id}
                          onClick={() => { setActiveTab(child.id, child.label); if(window.innerWidth < 1280) setSidebarOpen(false); }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md transition-all group ${activeTab === child.id ? 'bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-bold' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800'}`}
                        >
                          <span className="text-[13px]">{child.label}</span>
                          {isFeatureLocked(child.id) && <LockIcon size={10} weight="fill" className="text-amber-500 opacity-60" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <button 
                key={item.id} 
                onClick={() => { setActiveTab(item.id, item.label); if(window.innerWidth < 1280) setSidebarOpen(false); }} 
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-all group ${activeTab === item.id ? 'bg-blue-600 text-white shadow-md font-bold' : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`shrink-0 ${activeTab === item.id ? 'text-white' : 'text-slate-500 dark:text-zinc-400 group-hover:text-slate-900 dark:group-hover:text-zinc-100'}`}>{item.icon}</div> 
                  {(isSidebarOpen || window.innerWidth < 1280) && <span className="text-sm font-semibold">{item.label}</span>}
                </div>
                {isFeatureLocked(item.id) && (isSidebarOpen || window.innerWidth < 1280) && (
                  <LockIcon size={14} weight="fill" className="text-amber-500 opacity-60" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-zinc-800">
             <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100 transition-all group">
                <SignOut size={20} weight="regular" className="shrink-0" />
                {(isSidebarOpen || window.innerWidth < 1280) && <span className="text-sm font-semibold">Logout</span>}
             </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-zinc-900">
        <header className="hidden md:flex h-16 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 items-center justify-between px-6 shrink-0 z-[100] sticky top-0">
          <div className="flex items-center gap-4">
             <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1.5 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md transition-colors flex items-center justify-center">
                <List size={20} weight="regular" />
             </button>
             <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 capitalize hidden sm:block">
                  {activeTab === 'dashboard' ? 'Overview' : activeTab.replace(/students_|teachers_|fees_|settings_/g, '').replace(/_/g, ' ')}
                </h2>
             </div>
          </div>

          <div className="flex items-center gap-4">
            {activeTab !== 'dashboard' && !activeTab.startsWith('settings') && !activeTab.startsWith('fees') && activeTab !== 'students_admissions' && !activeTab.startsWith('teachers_') && activeTab !== 'enquiries' && activeTab !== 'students_credentials' && activeTab !== 'students_form_builder' && (
                <div className="hidden lg:flex items-center bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-md px-3 py-1.5 w-64 focus-within:bg-white dark:focus-within:bg-zinc-800 focus-within:border-blue-500 transition-all group">
                    <MagnifyingGlass size={16} weight="regular" className="text-slate-400 dark:text-zinc-500 group-focus-within:text-blue-500" />
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        className="bg-transparent border-none text-sm ml-2 focus:ring-0 text-slate-700 dark:text-zinc-200 w-full placeholder:text-slate-400 dark:placeholder:text-zinc-600 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            )}

            <div className="flex items-center gap-3">
                <button 
                  onClick={toggleDarkMode}
                  className="p-1.5 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md transition-colors flex items-center justify-center"
                  title="Toggle Dark Mode"
                >
                  {isDarkMode ? <Sun size={20} weight="regular" /> : <Moon size={20} weight="regular" />}
                </button>

                <button 
                  onClick={() => {
                    if (!document.fullscreenElement) {
                      document.documentElement.requestFullscreen().catch(err => {
                        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
                      });
                    } else {
                      if (document.exitFullscreen) {
                        document.exitFullscreen();
                      }
                    }
                  }}
                  className="p-1.5 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md transition-colors flex items-center justify-center"
                  title="Toggle Fullscreen"
                >
                  <ArrowsOut size={20} weight="regular" />
                </button>

                <button 
                  onClick={toggleCustomCursor}
                  className={`p-1.5 rounded-md transition-colors flex items-center justify-center ${isCustomCursorEnabled ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'}`}
                  title="Toggle Custom Cursor"
                >
                  <HandPointing size={20} weight={isCustomCursorEnabled ? 'fill' : 'regular'} />
                </button>

                <button 
                  onClick={() => setRefreshKey(prev => prev + 1)}
                  className="p-1.5 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md transition-colors flex items-center justify-center"
                  title="Reload Page"
                >
                    <ArrowsClockwise size={20} weight="regular" />
                </button>

                <div className="relative" ref={notificationRef}>
                  <button 
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className={`p-1.5 rounded-none relative transition-colors ${isNotificationsOpen ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'}`}
                  >
                      <Bell size={20} weight={isNotificationsOpen ? 'fill' : 'regular'} />
                      {allNotifications.length > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-none border-2 border-white dark:border-zinc-950 shake-animation"></span>
                      )}
                  </button>

                  <AnimatePresence>
                    {isNotificationsOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-none shadow-2xl z-[210] overflow-hidden"
                      >
                        <div className="p-4 border-b-2 border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                          <h3 className="font-black text-slate-800 dark:text-zinc-100 italic uppercase text-xs tracking-wider">Recent Notifications</h3>
                          <span className="text-[10px] font-black uppercase tracking-tighter text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-none border border-blue-200 dark:border-blue-900/50">
                            {allNotifications.length} Total
                          </span>
                        </div>
                        
                        <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                          {allNotifications.length > 0 ? (
                            allNotifications.slice(0, 3).map((note) => (
                              <button 
                                key={note.id}
                                onClick={() => { setIsNotificationsOpen(false); setActiveTab(note.link); }}
                                className="w-full p-4 text-left hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors border-b border-slate-50 dark:border-zinc-900 flex gap-3 group"
                              >
                                 <div className={`w-10 h-10 rounded-none border flex items-center justify-center shrink-0 ${
                                   note.type === 'complaint' ? 'bg-rose-100 dark:bg-rose-900/20 text-rose-600 border-rose-200 dark:border-rose-900/50' :
                                   note.type === 'enquiry' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 border-blue-200 dark:border-blue-900/50' :
                                   'bg-orange-100 dark:bg-orange-900/20 text-orange-600 border-orange-200 dark:border-orange-900/50'
                                 }`}>
                                   {note.type === 'complaint' ? <WarningCircle size={20} weight="bold" /> :
                                    note.type === 'enquiry' ? <UserPlus size={20} weight="bold" /> :
                                    <IdentificationCard size={20} weight="bold" />}
                                 </div>
                                 <div className="flex-1 min-w-0">
                                   <p className="text-sm font-black text-slate-800 dark:text-zinc-100 group-hover:text-[#1e3a8a] dark:group-hover:text-blue-400 transition-colors truncate uppercase tracking-tight">{note.title}</p>
                                   <p className="text-xs text-slate-500 dark:text-zinc-500 mt-0.5 line-clamp-2">{note.message}</p>
                                   <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-widest">
                                     {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                   </p>
                                 </div>
                              </button>
                            ))
                          ) : (
                            <div className="p-8 text-center">
                              <Bell size={32} className="mx-auto text-slate-200 mb-2" />
                              <p className="text-xs font-bold text-slate-400 italic uppercase">No new notifications</p>
                            </div>
                          )}
                        </div>
                        
                        <button 
                          onClick={() => { setIsNotificationsOpen(false); setActiveTab('notifications'); }}
                          className="w-full p-3 text-center text-xs font-black uppercase tracking-widest text-[#1e3a8a] dark:text-blue-400 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-850 transition-colors border-t-2 border-slate-200 dark:border-zinc-800"
                        >
                          View All Notifications
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="w-px h-5 bg-slate-200 dark:bg-zinc-800 mx-1 hidden sm:block"></div>

                <button 
                  onClick={() => setActiveTab('settings_design')} 
                  className={`flex items-center gap-2 pl-2 pr-1 py-1 rounded-none transition-all border border-transparent text-slate-700 dark:text-zinc-200`}
                >
                    <div className={`w-7 h-7 flex items-center justify-center font-bold text-xs overflow-hidden border rounded-none bg-slate-200 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 border-slate-300 dark:border-zinc-600`}>
                        {school.logoURL ? (
                          <img src={school.logoURL} className="w-full h-full object-cover" alt="School" />
                        ) : (
                          <span>{school.name[0]}</span>
                        )}
                    </div>
                    <div className="hidden md:block text-left mr-1">
                        <p className={`text-[10px] font-black uppercase tracking-widest leading-none text-slate-700 dark:text-zinc-200`}>
                          {school.name.length > 10 ? school.name.substring(0, 10) + '...' : school.name}
                        </p>
                    </div>
                </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-0 md:p-6 xl:p-8 custom-scrollbar">
            <div className="max-w-[1500px] mx-auto pb-24 md:pb-0">
              <div key={activeTab} className="animate-in fade-in-50 duration-200">
                {renderContent()}
              </div>
            </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 w-full z-[100] bg-white dark:bg-[#020617] border-t-2 border-slate-200 dark:border-[#334155] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] transition-colors duration-300">
            <div className="flex items-center justify-around w-full h-20 px-4 pb-2">
                <button onClick={() => setActiveTab('dashboard')} className="flex flex-col items-center justify-center w-full h-full gap-1 transition-all">
                    <div className={`p-2 rounded-none transition-all ${activeTab === 'dashboard' ? 'bg-[#1e3a8a] text-white -translate-y-2 shadow-lg shadow-[#1e3a8a]/30' : 'text-slate-600 dark:text-slate-400'}`}>
                        <Home01Icon size={24} />
                    </div>
                    <span className={`text-[10px] font-black uppercase transition-all ${activeTab === 'dashboard' ? 'text-[#1e3a8a] dark:text-[#D4AF37] opacity-100' : 'text-slate-700 dark:text-slate-400 opacity-100'}`}>Home</span>
                </button>
                
                <button 
                  onClick={() => setActiveTab('activity_log')} 
                  className="flex flex-col items-center justify-center w-full h-full gap-1 transition-all"
                >
                    <div className={`p-2 rounded-none transition-all ${activeTab === 'activity_log' ? 'bg-[#1e3a8a] text-white -translate-y-2 shadow-lg shadow-[#1e3a8a]/30' : 'text-slate-600 dark:text-slate-400'}`}>
                        <Lightning size={24} weight={activeTab === 'activity_log' ? 'fill' : 'regular'} />
                    </div>
                    <span className={`text-[10px] font-black uppercase transition-all ${activeTab === 'activity_log' ? 'text-[#1e3a8a] dark:text-[#D4AF37] opacity-100' : 'text-slate-700 dark:text-slate-400 opacity-100'}`}>Activity</span>
                </button>
                
                <button 
                  onClick={() => setActiveTab('complaints')} 
                  className="flex flex-col items-center justify-center w-full h-full gap-1 transition-all"
                >
                    <div className={`p-2 rounded-none transition-all ${activeTab === 'complaints' ? 'bg-[#1e3a8a] text-white -translate-y-2 shadow-lg shadow-[#1e3a8a]/30' : 'text-slate-600 dark:text-slate-400'}`}>
                        <WarningCircle size={24} weight={activeTab === 'complaints' ? 'fill' : 'regular'} />
                    </div>
                    <span className={`text-[10px] font-black uppercase transition-all ${activeTab === 'complaints' ? 'text-[#1e3a8a] dark:text-[#D4AF37] opacity-100' : 'text-slate-700 dark:text-slate-400 opacity-100'}`}>Issues</span>
                </button>

                <button onClick={() => setActiveTab('students_directory')} className="flex flex-col items-center justify-center w-full h-full gap-1 transition-all">
                    <div className={`p-2 rounded-none transition-all ${activeTab === 'students_directory' ? 'bg-[#1e3a8a] text-white -translate-y-2 shadow-lg shadow-[#1e3a8a]/30' : 'text-slate-600 dark:text-slate-400'}`}>
                        <Users size={24} weight={activeTab === 'students_directory' ? 'fill' : 'regular'} />
                    </div>
                    <span className={`text-[10px] font-black uppercase transition-all ${activeTab === 'students_directory' ? 'text-[#1e3a8a] dark:text-[#D4AF37] opacity-100' : 'text-slate-700 dark:text-slate-400 opacity-100'}`}>Students</span>
                </button>
            </div>
        </div>
      </main>
      {isCustomCursorEnabled && <CustomCursor color={isDarkMode ? '#60a5fa' : '#2563eb'} />}
    </div>
    </motion.div>
  );
};

export default PrincipalApp;
