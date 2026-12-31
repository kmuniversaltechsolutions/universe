import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe,
  Users,
  UserCheck,
  BookOpen,
  Calendar,
  Briefcase,
  Award,
  CreditCard,
  BarChart3,
  Search,
  Palette,
  Settings,
  LogOut,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  COURSES,
  INTERNSHIPS,
  getStoredCourses,
  addStoredCourse,
  getStoredWorkshops,
  addStoredWorkshop,
  type CourseItem,
  type WorkshopItem,
} from '../data/universeData';

type AdminTab =
  | 'dashboard'
  | 'cms'
  | 'students'
  | 'staff'
  | 'courses'
  | 'workshops'
  | 'self-learn'
  | 'internships'
  | 'certificates'
  | 'payments'
  | 'analytics'
  | 'seo'
  | 'theme'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'cms', label: 'Website CMS', icon: Globe },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'staff', label: 'Staff', icon: UserCheck },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'workshops', label: 'Workshops', icon: Calendar },
  { id: 'self-learn', label: 'Self Learn', icon: BookOpen },
  { id: 'internships', label: 'Internships', icon: Briefcase },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'seo', label: 'SEO', icon: Search },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [coursesList, setCoursesList] = useState<CourseItem[]>(() => getStoredCourses());
  const [workshopsList, setWorkshopsList] = useState<WorkshopItem[]>(() => getStoredWorkshops());
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    price: 0,
    discountPrice: '',
    discountCode: '',
    accessDays: 60,
    duration: '8 Weeks',
    instructor: '',
  });
  const [workshopForm, setWorkshopForm] = useState({
    title: '',
    date: '',
    mode: 'Live Online',
    seats: '30 seats left',
    meetingLink: '',
    description: '',
  });
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    revenue: COURSES.reduce((sum, c) => sum + c.price, 0),
    completionRate: 0,
  });

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const data = await apiRequest<{
          total_students?: number;
          active_students?: number;
          revenue?: number;
          completion_rate?: number;
        }>('/admin/stats');
        if (!active) return;
        setStats({
          totalStudents: data.total_students ?? 0,
          activeStudents: data.active_students ?? 0,
          revenue: data.revenue ?? COURSES.reduce((sum, c) => sum + c.price, 0),
          completionRate: data.completion_rate ?? 0,
        });
      } catch {
        // Backend endpoint optional; keep computed local data
      }
    };
    loadStats();
    const timer = setInterval(loadStats, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
            <span className="text-lg font-extrabold tracking-tight">
              <span className="text-blue-600">KM</span> Admin
            </span>
          </div>

          <nav className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="text-xs text-slate-400 truncate">
            {user?.email || 'admin@kmunitech.com'}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <h1 className="text-base font-bold text-slate-900 capitalize">
            {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
          </h1>
        </header>

        <main className="flex-1 p-8 space-y-6 overflow-y-auto">
          {(activeTab === 'dashboard' || activeTab === 'analytics') && (
            <>
              {/* Top Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Total Students</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {stats.totalStudents}
                    </div>
                  </div>
                  <Users className="w-5 h-5 text-indigo-500" />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Active Students</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {stats.activeStudents}
                    </div>
                  </div>
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Revenue</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      ₹{stats.revenue}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-sky-500">₹</span>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Courses</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {coursesList.length}
                    </div>
                  </div>
                  <BookOpen className="w-5 h-5 text-indigo-500" />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Workshops</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {workshopsList.length}
                    </div>
                  </div>
                  <Calendar className="w-5 h-5 text-sky-500" />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Internships</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {INTERNSHIPS.length}
                    </div>
                  </div>
                  <Briefcase className="w-5 h-5 text-emerald-500" />
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Revenue Growth</h2>
                  <div className="h-52 flex items-end justify-between gap-2 border-b border-l border-slate-200 p-4 text-xs text-slate-400">
                    {[5, 12, 8, 25, 45, 22, 85, 18, 12, 32, 10, 5].map((val, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-2.5 rounded-full bg-indigo-500"
                          style={{ height: `${val}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Student Growth</h2>
                  <div className="h-52 flex items-end justify-between gap-3 border-b border-l border-slate-200 p-4">
                    {[10, 10, 75, 22, 15, 92, 12].map((val, idx) => (
                      <div
                        key={idx}
                        className="flex-1 bg-sky-500 rounded-t-md"
                        style={{ height: `${val}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Completion Rate */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">Completion Rate</h2>
                <div className="text-3xl font-extrabold text-emerald-500 mt-2">
                  {stats.completionRate}%
                </div>
              </div>
            </>
          )}

          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-indigo-600">
                  Certificate Management
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Upload your certificate template and view all issued certificates
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-xs">
                <h3 className="text-base font-bold text-slate-900">Certificate Template</h3>
                <p className="text-xs text-slate-500">
                  Upload your certificate design as an image (JPG or PNG). The student&apos;s name,
                  course name, date, certificate ID, and QR code will be automatically overlaid on it
                  when generated.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-2">
                  <div className="w-60 h-40 rounded-xl border border-slate-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 flex flex-col items-center justify-center p-4 text-center">
                    <div className="text-xs font-bold text-emerald-700">CERTIFICATE</div>
                    <div className="text-[10px] text-slate-500 mt-1">OF COMPLETION</div>
                    <div className="text-[10px] text-slate-400 mt-3">
                      THIS CERTIFICATE IS PRESENTED TO
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Upload className="w-4 h-4" /> Upload Certificate Template
                    </button>
                    <ul className="text-xs text-slate-500 space-y-1 list-disc list-inside">
                      <li>Recommended size: A4 Landscape (2480 × 1754 px)</li>
                      <li>Format: JPG or PNG</li>
                      <li>Leave space at ~55% from top for student name</li>
                      <li>Bottom-right corner reserved for QR code</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900">Issued Certificates (0)</h3>
                <p className="text-sm text-slate-400 mt-2">No certificates issued yet.</p>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-gradient-to-r from-indigo-50 via-sky-50 to-emerald-50 border border-indigo-100 p-6">
                <div className="text-xs font-bold tracking-[0.15em] text-indigo-600 uppercase">
                  COURSE BUILDER
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Build a complete learning journey
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Create a course, then add weeks, modules, lessons, videos, and assessments below.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Create a new course</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    These details appear in your public course catalogue. Once saved, add the weekly learning path below.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!courseForm.title.trim()) return;
                    const updated = addStoredCourse({
                      id: `course-${Date.now()}`,
                      title: courseForm.title.trim(),
                      category: courseForm.category.trim() || 'Web Development',
                      level: courseForm.level,
                      price: Number(courseForm.price) || 0,
                      accessDays: Number(courseForm.accessDays) || 60,
                      description: courseForm.description.trim() || 'Instructor-led course.',
                      featured: true,
                    });
                    setCoursesList(updated);
                    setCourseForm({
                      title: '',
                      description: '',
                      category: 'Web Development',
                      level: 'beginner',
                      price: 0,
                      discountPrice: '',
                      discountCode: '',
                      accessDays: 60,
                      duration: '8 Weeks',
                      instructor: '',
                    });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Title</label>
                    <input
                      type="text"
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
                    <textarea
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                    <input
                      type="text"
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Level</label>
                    <select
                      value={courseForm.level}
                      onChange={(e) =>
                        setCourseForm({
                          ...courseForm,
                          level: e.target.value as 'beginner' | 'intermediate' | 'advanced',
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Discount Price (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Leave empty to use full price"
                      value={courseForm.discountPrice}
                      onChange={(e) => setCourseForm({ ...courseForm, discountPrice: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Access Days</label>
                    <input
                      type="number"
                      min={1}
                      value={courseForm.accessDays}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, accessDays: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Course Duration</label>
                    <input
                      type="text"
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Discount Code (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. UNIVERSE20"
                      value={courseForm.discountCode}
                      onChange={(e) => setCourseForm({ ...courseForm, discountCode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Instructor</label>
                    <input
                      type="text"
                      value={courseForm.instructor}
                      onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                  >
                    Create Course
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Courses ({coursesList.length})
                </h3>
                {coursesList.length === 0 ? (
                  <p className="text-sm text-slate-400">No courses added yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {coursesList.map((c) => (
                      <li key={c.id} className="py-2.5 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{c.title}</span>
                        <span className="text-xs text-slate-500">
                          {c.category} · ₹{c.price}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === 'workshops' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Add New Workshop (Admin Only)</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!workshopForm.title.trim()) return;
                    const updated = addStoredWorkshop({
                      id: `ws-${Date.now()}`,
                      title: workshopForm.title.trim(),
                      date: workshopForm.date.trim() || 'Upcoming · 10:00 AM IST',
                      mode: workshopForm.mode,
                      seats: workshopForm.seats,
                      description: workshopForm.description.trim() || 'Live hands-on workshop.',
                    });
                    setWorkshopsList(updated);
                    setWorkshopForm({
                      title: '',
                      date: '',
                      mode: 'Live Online',
                      seats: '30 seats left',
                      meetingLink: '',
                      description: '',
                    });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Workshop Title"
                    value={workshopForm.title}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, title: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Date & Time (e.g. Saturday 10 AM)"
                    value={workshopForm.date}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, date: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="Meeting Link (runs on our site)"
                    value={workshopForm.meetingLink}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, meetingLink: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <textarea
                    placeholder="Workshop description"
                    value={workshopForm.description}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, description: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    rows={2}
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                  >
                    Add Workshop
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Workshops ({workshopsList.length})
                </h3>
                {workshopsList.length === 0 ? (
                  <p className="text-sm text-slate-400">No workshops added yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {workshopsList.map((w) => (
                      <li key={w.id} className="py-2.5 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{w.title}</span>
                        <span className="text-xs text-slate-500">{w.date}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === 'self-learn' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Self Learn</h2>
              <p className="text-sm text-slate-500">
                Add and manage self-paced learning modules, videos, and practice tasks.
              </p>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Payment QR Code</h2>
                <p className="text-xs text-slate-500">
                  Upload your UPI / Payment QR code image so students can scan and pay.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="w-44 h-44 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-xs text-slate-400">
                    <CreditCard className="w-8 h-8 mb-2 text-slate-300" />
                    <span>QR Code Preview</span>
                  </div>
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Upload Payment QR</span>
                      <input type="file" accept="image/*" className="hidden" />
                    </label>
                    <p className="text-xs text-slate-400">Supported formats: PNG, JPG</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Payment User Details &amp; Screenshots
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 pr-4">Student Name</th>
                        <th className="py-2.5 pr-4">Email / Mobile</th>
                        <th className="py-2.5 pr-4">Amount</th>
                        <th className="py-2.5 pr-4">Transaction ID</th>
                        <th className="py-2.5 pr-4">Screenshot</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-400">
                          No payment screenshots submitted yet.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'dashboard' &&
            activeTab !== 'analytics' &&
            activeTab !== 'certificates' &&
            activeTab !== 'courses' &&
            activeTab !== 'workshops' &&
            activeTab !== 'self-learn' &&
            activeTab !== 'payments' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 capitalize">{activeTab}</h2>
              <p className="text-sm text-slate-500 mt-1">
                Manage {activeTab} settings and records from this panel.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
