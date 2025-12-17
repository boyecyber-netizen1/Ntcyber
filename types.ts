// Data Models matching the Django Backend Requirements

export enum UserRole {
  STUDENT = 'student',
  ADMIN = 'admin',
  DIRECTOR = 'director',
  TEACHER = 'teacher',
  PARENT = 'parent',
  GUEST = 'guest'
}

export enum GradeLevel {
  GRADE_9 = '9',
  GRADE_10 = '10',
  GRADE_11 = '11',
  GRADE_12 = '12'
}

export enum StreamType {
  NATURAL_SCIENCE = 'Natural Science',
  SOCIAL_SCIENCE = 'Social Science',
  GENERAL = 'General' // For Grade 9/10
}

export interface School {
  id: string;
  name: string;
  region: string;
  logoUrl?: string;
  subscriptionActive: boolean;
  plan: 'free' | 'premium';
}

export interface Teacher {
  id: string;
  schoolId: string;
  name: string;
  subjects: string[];
  grades: GradeLevel[];
  streams: StreamType[];
  photoUrl?: string;
  consentPhoto: boolean; // Privacy consent
  averageRating: number;
  totalRatings: number;
  // New fields
  experienceYears: number;
  cvUrl?: string;
  isActive: boolean;
}

export interface Student {
  id: string; // Encrypted ID from backend
  name?: string; // Optional for display
  schoolId: string;
  phoneNumber?: string; // Used for OTP
  email?: string; // Alternative for OTP
  grade: GradeLevel;
  stream?: StreamType;
  section?: string;
}

// Student Analytics Models
export interface StudentSubjectPerformance {
  subject: string;
  score: number; // 0-100
  classAverage: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  trend: 'up' | 'down' | 'stable';
}

export interface StudentAnalytics {
  studentId: string;
  gpa: number;
  attendancePercentage: number;
  classRank: number;
  totalStudents: number;
  subjects: StudentSubjectPerformance[];
  history: { term: string; gpa: number }[];
}

// The 15 Criteria
export type RatingCriteria = 
  | 'clarity' | 'management' | 'respect' | 'punctuality' | 'assessment' 
  | 'engagement' | 'preparation' | 'subjectKnowledge' | 'fairness' | 'feedback'
  | 'accessibility' | 'technologyUse' | 'ethics' | 'motivation' | 'safety';

export const RATING_CRITERIA_LABELS: Record<RatingCriteria, string> = {
  clarity: 'Teaching Clarity',
  management: 'Classroom Management',
  respect: 'Respect for Students',
  punctuality: 'Punctuality',
  assessment: 'Assessment Quality',
  engagement: 'Student Engagement',
  preparation: 'Lesson Preparation',
  subjectKnowledge: 'Subject Knowledge',
  fairness: 'Grading Fairness',
  feedback: 'Quality of Feedback',
  accessibility: 'Availability for Help',
  technologyUse: 'Use of Teaching Aids',
  ethics: 'Professional Ethics',
  motivation: 'Ability to Motivate',
  safety: 'Safe Environment'
};

export interface Rating {
  id: string;
  teacherId: string;
  studentIdHash: string; // Encrypted
  scores: Record<RatingCriteria, number>; // 1-5
  averageScore: number;
  timestamp: Date;
  term: string;
  comment?: string;
}

export interface ParentMessage {
  id: string;
  teacherId: string;
  parentId: string;
  studentName?: string; // Optional context
  message: string;
  date: string;
}

export interface Textbook {
  id: string;
  schoolId: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  stream?: StreamType;
  fileUrl: string;
  fileSize: string; // e.g. "12 MB"
  uploadDate: string;
}

export interface AuthState {
  user: Student | { role: UserRole; schoolId: string; name: string; id: string } | null;
  role: UserRole;
  isAuthenticated: boolean;
  schoolId: string | null; // Multi-tenancy context
}