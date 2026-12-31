export interface CourseItem {
  id: string;
  title: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  price: number;
  accessDays: number;
  featured?: boolean;
}

export interface WorkshopItem {
  id: string;
  title: string;
  date: string;
  mode: string;
  seats: string;
  description: string;
}

export interface InternshipItem {
  id: string;
  title: string;
  duration: string;
  stipend: string;
  skills: string[];
  description: string;
}

export interface MentorItem {
  id: string;
  name: string;
  role: string;
}

export const COURSES: CourseItem[] = [];

export const WORKSHOPS: WorkshopItem[] = [];

export const INTERNSHIPS: InternshipItem[] = [];

export const MENTORS: MentorItem[] = [];

const COURSES_KEY = 'universe_courses';
const WORKSHOPS_KEY = 'universe_workshops';

export function getStoredCourses(): CourseItem[] {
  try {
    const raw = localStorage.getItem(COURSES_KEY);
    return raw ? (JSON.parse(raw) as CourseItem[]) : COURSES;
  } catch {
    return COURSES;
  }
}

export function addStoredCourse(course: CourseItem): CourseItem[] {
  const next = [...getStoredCourses(), course];
  localStorage.setItem(COURSES_KEY, JSON.stringify(next));
  return next;
}

export function getStoredWorkshops(): WorkshopItem[] {
  try {
    const raw = localStorage.getItem(WORKSHOPS_KEY);
    return raw ? (JSON.parse(raw) as WorkshopItem[]) : WORKSHOPS;
  } catch {
    return WORKSHOPS;
  }
}

export function addStoredWorkshop(workshop: WorkshopItem): WorkshopItem[] {
  const next = [...getStoredWorkshops(), workshop];
  localStorage.setItem(WORKSHOPS_KEY, JSON.stringify(next));
  return next;
}

export const TESTIMONIALS = [
  {
    name: 'Ananya R.',
    role: 'UI/UX Designer',
    initial: 'A',
    quote:
      'I landed a UX job at a top startup just 3 months after completing the design course. The projects were hands-on and the community was incredibly supportive.',
  },
  {
    name: 'Karthik M.',
    role: 'ML Engineer',
    initial: 'K',
    quote:
      'The ML course was the most practical I have found online. Real datasets, real problems, real feedback. My salary doubled after getting certified.',
  },
  {
    name: 'Divya S.',
    role: 'Full Stack Developer',
    initial: 'D',
    quote:
      'I was a complete beginner in web dev. 6 months later I built and shipped my own SaaS product. KM UniTech gave me everything I needed.',
  },
];
