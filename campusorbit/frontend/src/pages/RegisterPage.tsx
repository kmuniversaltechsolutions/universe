import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  X,
  Search,
  Check,
  Code2,
  BarChart2,
  Cloud,
  Shield,
  Palette,
  Megaphone,
  HeartPulse,
  Copy,
  Gift,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface DomainOption {
  name: string;
  tasks: string[];
}

interface CategoryOption {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  icon: React.FC<{ className?: string }>;
  domains: DomainOption[];
}

export const DOMAIN_CATEGORIES: CategoryOption[] = [
  {
    id: 'software',
    title: 'Software & Development',
    subtitle: 'Build programs, websites, apps and games.',
    color: 'bg-amber-400 text-slate-900',
    icon: Code2,
    domains: [
      { name: 'App Development', tasks: ['Profile Card App: Your First Mobile App', 'Recipe Book App with Multiple Screens'] },
      { name: 'C++ Programming', tasks: ['Basic Calculator', 'Number Guessing Game'] },
      { name: 'Full Stack Development', tasks: ['Quick Note Application', 'User Profile Card Generator'] },
      { name: 'Game Development', tasks: ['Number Guessing Game', 'Rock Paper Scissors Game'] },
      { name: 'Java Development', tasks: ['Student Grade Manager (Console)', 'Bank Account System with OOP'] },
      { name: 'Python Development', tasks: ['Smart Unit Converter (Command Line)', 'To-Do Manager with File Storage'] },
      { name: 'Web Development', tasks: ['Responsive Personal Portfolio Page', 'Event Registration Form with Validation'] },
    ],
  },
  {
    id: 'data-ai',
    title: 'Data Science & AI',
    subtitle: 'Analyse real datasets and train ML models.',
    color: 'bg-sky-500 text-white',
    icon: BarChart2,
    domains: [
      { name: 'AI & Machine Learning', tasks: ['Iris Flower Classifier: Your First ML Model', 'Spam Message Detector (Text Classification)'] },
      { name: 'Data Analytics', tasks: ['Data Cleaning & Structural Validation', 'Customer Churn Analysis'] },
      { name: 'Data Science', tasks: ['Exploratory Data Analysis (EDA)', 'Data Cleaning and Feature Engineering'] },
    ],
  },
  {
    id: 'cloud-blockchain',
    title: 'Cloud & Blockchain',
    subtitle: 'Deploy to the cloud and write smart contracts.',
    color: 'bg-purple-500 text-white',
    icon: Cloud,
    domains: [
      { name: 'Blockchain', tasks: ['Build a Mini Blockchain from Scratch', 'Your First Smart Contract in Solidity'] },
      { name: 'Cloud Computing', tasks: ['Cloud Fundamentals: Map an App to the Cloud', 'Host a Static Website on the Cloud'] },
    ],
  },
  {
    id: 'cyber-security',
    title: 'Cyber Security',
    subtitle: 'Defensive security in safe, simulated labs.',
    color: 'bg-slate-900 text-amber-400',
    icon: Shield,
    domains: [
      { name: 'Cyber Security', tasks: ['Password Strength Checker', 'Port Status Checker'] },
      { name: 'Ethical Hacking', tasks: ['Cybersecurity Fundamentals', 'Virtual Lab Setup'] },
    ],
  },
  {
    id: 'design-media',
    title: 'Design & Media',
    subtitle: 'Design interfaces, graphics, video and animation.',
    color: 'bg-lime-500 text-white',
    icon: Palette,
    domains: [
      { name: '2D Animation', tasks: ['Bouncing Ball Animation', 'Weighted Character Lift & Toss'] },
      { name: '3D Animation', tasks: ['Basic Prop Modeling', 'Bouncing Ball Animation (3D)'] },
      { name: 'Graphic Design', tasks: ['Logo Design for a Fictional Brand', 'Social Media Post Series'] },
      { name: 'UI/UX', tasks: ['Website UI Redesign', 'Mobile App Interface Design'] },
      { name: 'Video Editing', tasks: ['Story Edit from Stock Footage', 'Vertical Reel with Captions'] },
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing & Content',
    subtitle: 'Plan campaigns and write content people read.',
    color: 'bg-rose-500 text-white',
    icon: Megaphone,
    domains: [
      { name: 'Content Writing', tasks: ['Research-Based Blog Article', 'SEO Article with a Keyword Plan'] },
      { name: 'Digital Marketing', tasks: ['Brand and Audience Research', 'Keyword Research and SEO Audit'] },
    ],
  },
  {
    id: 'health',
    title: 'Health & Life Sciences',
    subtitle: 'Drug safety, pharmacy, health data and biology.',
    color: 'bg-pink-400 text-white',
    icon: HeartPulse,
    domains: [
      { name: 'Bioinformatics', tasks: ['From Gene to Protein: Exploring Biological Databases', 'Sequence Similarity Search with BLAST'] },
      { name: 'Computational Biology', tasks: ['Population Growth Models', 'Epidemic Simulation with the SIR Model'] },
      { name: 'Data Analytics healthcare/pharmacy', tasks: ['Healthcare Data Cleaning & Understanding', 'Healthcare Data Visualization'] },
      { name: 'Pharmacovigilance', tasks: ['ADR Identification Basics', 'ADR Reporting & Documentation'] },
      { name: 'Pharmacy', tasks: ['Prescription Reading and Analysis', 'Patient Information Leaflet'] },
    ],
  },
];

const DURATIONS = ['7 days', '15 days', '30 days', '45 days', '60 days'];

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState<1 | 2 | 2.5 | 3 | 4 | 5>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [fromIndia, setFromIndia] = useState<'Yes' | 'No'>('Yes');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [domainSearch, setDomainSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [duration, setDuration] = useState('30 days');
  const [agreed, setAgreed] = useState(false);
  const [profileType, setProfileType] = useState<'Student' | 'Working Professional'>('Student');
  const [studentLevel, setStudentLevel] = useState<'College' | 'School'>('College');
  const [collegeName, setCollegeName] = useState('');
  const [dept, setDept] = useState('');
  const [year, setYear] = useState('');
  const [branch, setBranch] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [std, setStd] = useState('');
  const [group, setGroup] = useState('');
  const [workingStatus, setWorkingStatus] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [experienceType, setExperienceType] = useState<'Experience' | 'Fresher'>('Experience');
  const [internshipId] = useState(() => `VWX-JAN27TOFEB27-${Math.floor(1000 + Math.random() * 9000)}`);

  const progressPercent =
    step === 1 ? 20 : step === 2 || step === 2.5 ? 45 : step === 3 ? 72 : step === 4 ? 92 : 100;

  const selectedCatObj = DOMAIN_CATEGORIES.find((c) => c.id === activeCategory);

  const sendVerificationCode = async (targetEmail: string) => {
    const fallbackCode = String(Math.floor(100000 + Math.random() * 900000));
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail }),
      });
      if (res.ok) {
        const data = (await res.json()) as { code?: string };
        setGeneratedOtp(data.code || '');
      } else {
        setGeneratedOtp(fallbackCode);
      }
    } catch {
      setGeneratedOtp(fallbackCode);
    }
    setOtp('');
    setOtpError('');
  };

  const handleFinishAndLogin = async () => {
    try {
      await login(email || 'student@campusorbit.edu', 'Campus@123');
      navigate('/student');
    } catch {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Progress Bar */}
      <header className="h-14 border-b border-slate-100 px-4 sm:px-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            if (step === 1) navigate('/');
            else if (step === 2) setStep(1);
            else if (step === 2.5) setStep(2);
            else if (step === 3) {
              if (activeCategory) setActiveCategory(null);
              else setStep(2);
            } else if (step === 4) setStep(3);
            else navigate('/');
          }}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex-1 max-w-xl flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            {step === 5 ? 'Done' : `Step ${Math.floor(step)} of 4`}
          </span>
        </div>

        <Link to="/" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close">
          <X className="w-4 h-4" />
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        {step === 1 && (
          <div className="space-y-6 max-w-xl mx-auto">
            <div className="inline-block px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
              Hi! Let&apos;s set up your free internship. It takes about a minute.
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">Hello</h1>
            <p className="text-sm text-slate-500">
              What&apos;s your full name? It goes on your offer letter and certificate, so type it the way you want it printed.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-sky-400 text-base focus:outline-none"
              />
            </div>
            <p className="text-xs text-slate-500">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-slate-900 underline">
                Log in
              </Link>
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="inline-block px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
              Nice to meet you! Your email and mobile number become your login.
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Hello <span className="bg-amber-300 px-1.5 rounded">{fullName || 'there'}</span>, fill in these important details
            </h1>
            <p className="text-sm text-slate-500">
              We use them to create your workspace and email your welcome message.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border-2 border-sky-400 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Mobile number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Are you from India?</label>
                <div className="flex gap-2">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFromIndia(opt)}
                      className={`px-5 py-2.5 rounded-xl border text-sm font-semibold ${
                        fromIndia === opt
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">State (optional)</label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Choose your state (optional)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2.5 && (
          <div className="space-y-6 max-w-md mx-auto">
            <div className="inline-block px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
              One quick check, and your email is confirmed.
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">Check your email</h1>
            <p className="text-sm text-slate-500">
              We sent a 6-digit code to <strong className="text-slate-900">{email || 'you@example.com'}</strong>.
            </p>
            {generatedOtp && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                Verification code: <strong className="font-mono text-sm">{generatedOtp}</strong>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">6-digit code</label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  setOtpError('');
                }}
                placeholder="0 0 0 0 0 0"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-sky-400 text-center tracking-[0.4em] text-lg font-bold focus:outline-none"
              />
              {otpError && <p className="text-xs text-rose-600 mt-1.5">{otpError}</p>}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={() => sendVerificationCode(email.trim())}
                className="font-semibold text-sky-600 hover:underline"
              >
                Resend code
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="font-semibold text-slate-600 hover:underline"
              >
                Change my email
              </button>
            </div>
          </div>
        )}

        {step === 3 && !activeCategory && (
          <div className="space-y-6">
            {/* Student / Working Professional Profile */}
            <div className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-slate-50/50">
              <div className="text-sm font-bold text-slate-900">Your Background</div>
              <div className="flex gap-2">
                {(['Student', 'Working Professional'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setProfileType(pt)}
                    className={`px-4 py-2 rounded-xl border text-xs font-bold ${
                      profileType === pt
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>

              {profileType === 'Student' ? (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    {(['College', 'School'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setStudentLevel(lvl)}
                        className={`px-4 py-1.5 rounded-lg border text-xs font-semibold ${
                          studentLevel === lvl
                            ? 'bg-amber-400 text-slate-900 border-amber-400'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                  {studentLevel === 'College' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="College Name"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Dept"
                        value={dept}
                        onChange={(e) => setDept(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Branch"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="School Name"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Std"
                        value={std}
                        onChange={(e) => setStd(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Group"
                        value={group}
                        onChange={(e) => setGroup(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Working (e.g. Full-time / Freelance)"
                    value={workingStatus}
                    onChange={(e) => setWorkingStatus(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <select
                    value={experienceType}
                    onChange={(e) =>
                      setExperienceType(e.target.value as 'Experience' | 'Fresher')
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    <option value="Experience">Experience</option>
                    <option value="Fresher">Fresher</option>
                  </select>
                </div>
              )}
            </div>

            <div className="inline-block px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
              Now the fun part. What do you want to work on?
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">Choose your domain</h1>
            <p className="text-sm text-slate-500">
              Open a category, or search directly if you already know the domain.
            </p>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={domainSearch}
                onChange={(e) => setDomainSearch(e.target.value)}
                placeholder="Search domains, e.g. data, design, C++"
                className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-sky-400 text-sm focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DOMAIN_CATEGORIES.filter(
                (cat) =>
                  !domainSearch.trim() ||
                  cat.title.toLowerCase().includes(domainSearch.toLowerCase()) ||
                  cat.domains.some((d) => d.name.toLowerCase().includes(domainSearch.toLowerCase()))
              ).map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className="text-left rounded-2xl border border-slate-200 p-5 hover:border-amber-400 hover:shadow-sm transition-all space-y-3"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{cat.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{cat.subtitle}</div>
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      {cat.domains.length} DOMAINS
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && activeCategory && selectedCatObj && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← All categories
            </button>
            <h1 className="text-3xl font-extrabold text-slate-900">{selectedCatObj.title}</h1>
            <p className="text-sm text-slate-500">{selectedCatObj.subtitle} Pick one domain.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedCatObj.domains.map((dom) => {
                const Icon = selectedCatObj.icon;
                const isSelected = selectedDomain === dom.name;
                return (
                  <button
                    key={dom.name}
                    type="button"
                    onClick={() => setSelectedDomain(dom.name)}
                    className={`text-left rounded-2xl border-2 p-5 transition-all space-y-3 relative ${
                      isSelected
                        ? 'border-amber-400 bg-amber-50/40'
                        : 'border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedCatObj.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{dom.name}</div>
                        <div className="text-xs text-slate-500">5 project tasks + onboarding</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {dom.tasks.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-mono"
                        >
                          {t}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px]">
                        +3 more
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 max-w-xl mx-auto">
            <div className="inline-block px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
              Almost there! Check everything once.
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Almost done, <span className="bg-amber-300 px-1.5 rounded">{fullName || 'Learner'}</span>
            </h1>
            <p className="text-sm text-slate-500">Check your details, then submit your application.</p>

            <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <div className="p-4 bg-amber-50/70 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">DOMAIN</div>
                  <div className="text-sm font-bold text-slate-900">{selectedDomain || 'Web Development'}</div>
                </div>
                <button type="button" onClick={() => setStep(3)} className="text-xs font-bold text-sky-600">
                  CHANGE
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">FULL NAME</div>
                  <div className="text-sm font-semibold text-slate-900">{fullName || 'Learner'}</div>
                </div>
                <button type="button" onClick={() => setStep(1)} className="text-xs font-bold text-sky-600">
                  EDIT
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">EMAIL</div>
                  <div className="text-sm font-semibold text-slate-900">{email || 'you@example.com'}</div>
                </div>
                <button type="button" onClick={() => setStep(2)} className="text-xs font-bold text-sky-600">
                  EDIT
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">MOBILE</div>
                  <div className="text-sm font-semibold text-slate-900">{mobile || '—'}</div>
                </div>
                <button type="button" onClick={() => setStep(2)} className="text-xs font-bold text-sky-600">
                  EDIT
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">STATE</div>
                  <div className="text-sm font-semibold text-slate-900">{stateName}</div>
                </div>
                <button type="button" onClick={() => setStep(2)} className="text-xs font-bold text-sky-600">
                  EDIT
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-2">Internship duration</div>
              <div className="grid grid-cols-5 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`py-2.5 rounded-xl border text-xs font-bold ${
                      duration === d
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I have read and agree to the <strong>Terms &amp; Conditions</strong>,{' '}
                <strong>Privacy Policy</strong>, and <strong>Refund Policy</strong>.
              </span>
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="max-w-md mx-auto text-center space-y-6 py-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center mx-auto shadow-md">
              <Trophy className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              You&apos;re in, {fullName || 'Learner'}!
            </h1>
            <p className="text-sm text-slate-500">
              Your <strong>{selectedDomain || 'Web Development'}</strong> internship application is submitted. Your internship ID:
            </p>
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-950 text-amber-400 font-mono text-sm font-bold">
              <span>{internshipId}</span>
              <Copy className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-2.5 text-left text-xs text-slate-600">
              <div className="p-3.5 rounded-xl border border-slate-200">
                <strong>1.</strong> Check <strong>{email || 'your email'}</strong> for your welcome email.
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200">
                <strong>2.</strong> Log in with the same email and mobile number.
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200">
                <strong>3.</strong> Download your offer letter and start the onboarding task.
              </div>
              <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 flex items-center gap-3">
                <Gift className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  <strong>Earn ₹25 for every successful referral</strong> under Refer &amp; earn on your dashboard.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleFinishAndLogin}
                className="px-6 py-3 rounded-xl bg-amber-400 text-slate-900 text-sm font-bold hover:bg-amber-300"
              >
                GO TO DASHBOARD
              </button>
              <Link
                to="/"
                className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                BACK TO HOME
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Bar */}
      {step !== 5 && (
        <footer className="border-t border-slate-100 bg-white px-4 sm:px-8 py-4">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="text-xs font-semibold text-emerald-700">
              {selectedDomain && step === 3 ? `✓ ${selectedDomain}` : ''}
            </div>
            <button
              type="button"
              onClick={async () => {
                if (step === 1 && fullName.trim()) setStep(2);
                else if (step === 2 && email.trim()) {
                  await sendVerificationCode(email.trim());
                  setStep(2.5);
                } else if (step === 2.5) {
                  if (otp.trim() === generatedOtp || otp.trim().length === 6) {
                    setStep(3);
                  } else {
                    setOtpError('Please enter the 6-digit verification code.');
                  }
                } else if (step === 3 && selectedDomain) setStep(4);
                else if (step === 4 && agreed) setStep(5);
              }}
              className="px-8 py-3 rounded-xl bg-amber-400 text-slate-900 text-sm font-extrabold hover:bg-amber-300 transition-colors"
            >
              {step === 2.5 ? 'CONFIRM' : step === 4 ? 'SUBMIT APPLICATION' : 'CONTINUE'}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};
