export type Role = 'Student' | 'Faculty' | 'Admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  department_id: number | null;
  department_name?: string | null;
  department_code?: string | null;
  roll_or_emp_id: string;
  semester: number;
}

export interface CourseAttendance {
  course_id: number;
  code: string;
  title: string;
  total_classes: number;
  attended_classes: number;
  percentage: number;
}

export interface MarkItem {
  id: number;
  code: string;
  title: string;
  assessment: string;
  score: number;
  max_score: number;
}

export interface TimetableItem {
  id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
  code: string;
  title: string;
}

export interface StudentAssignment {
  id: number;
  title: string;
  description: string;
  due_date: string;
  code: string;
  course_title: string;
  submission_id: number | null;
  submission_status: 'Submitted' | 'Reviewed' | 'Needs Revision' | null;
  grade: string | null;
  feedback: string | null;
  submitted_content: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  audience: 'All' | 'Student' | 'Faculty';
  created_at: string;
}

export interface StudentDashboardData {
  overall_attendance: number;
  attendance_by_course: CourseAttendance[];
  marks: MarkItem[];
  timetable: TimetableItem[];
  assignments: StudentAssignment[];
  announcements: Announcement[];
}

export interface FacultyCourse {
  id: number;
  code: string;
  title: string;
  credits: number;
  semester: number;
}

export interface FacultySubmission {
  id: number;
  assignment_id: number;
  assignment_title: string;
  course_code: string;
  student_name: string;
  roll_or_emp_id: string;
  content: string;
  submitted_at: string;
  status: 'Submitted' | 'Reviewed' | 'Needs Revision';
  grade: string | null;
  feedback: string | null;
}

export interface FacultyDashboardData {
  courses: FacultyCourse[];
  students: {
    id: number;
    name: string;
    email: string;
    roll_or_emp_id: string;
    semester: number;
  }[];
  assignments: {
    id: number;
    title: string;
    description: string;
    due_date: string;
    code: string;
    course_title: string;
  }[];
  submissions: FacultySubmission[];
  announcements: Announcement[];
}

export interface Department {
  id: number;
  code: string;
  name: string;
  head: string;
}

export interface AdminCourse {
  id: number;
  code: string;
  title: string;
  department_id: number;
  department_code?: string;
  faculty_id?: number | null;
  faculty_name?: string | null;
  credits: number;
  semester: number;
}

export interface AdminOverviewData {
  users: User[];
  departments: Department[];
  courses: AdminCourse[];
  announcements: Announcement[];
}
