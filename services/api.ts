import { GradeLevel, School, StreamType, Teacher, UserRole, RatingCriteria, Rating, Student, StudentAnalytics } from '../types';

// --- MOCK DATA ---

const MOCK_SCHOOLS: School[] = [
  { id: 'sch_001', name: 'Bole High School', region: 'Addis Ababa', subscriptionActive: true },
  { id: 'sch_002', name: 'Hawassa Secondary', region: 'Sidama', subscriptionActive: true },
  { id: 'sch_demo', name: 'NT-CYBER Demo School', region: 'Virtual', subscriptionActive: false }, // For demo page
];

// Mock Users for dynamic login
const MOCK_STAFF_USERS = [
  { username: 'admin', password: 'password', role: UserRole.ADMIN, name: 'Admin User', schoolId: 'sch_001' },
  { username: 'director', password: '1221', role: UserRole.DIRECTOR, name: 'School Director', schoolId: 'sch_001' },
  { username: 'admin', password: 'password', role: UserRole.ADMIN, name: 'Admin User', schoolId: 'sch_demo' },
];

let MOCK_TEACHERS: Teacher[] = [
  // School 001 Teachers
  {
    id: 't_001',
    schoolId: 'sch_001',
    name: 'Abebe Bikila',
    subjects: ['Physics', 'Mathematics'],
    grades: [GradeLevel.GRADE_11, GradeLevel.GRADE_12],
    streams: [StreamType.NATURAL_SCIENCE],
    consentPhoto: true,
    photoUrl: 'https://picsum.photos/200/200?random=1',
    averageRating: 4.8,
    totalRatings: 120,
    experienceYears: 12,
    cvUrl: '#',
    isActive: true
  },
  {
    id: 't_002',
    schoolId: 'sch_001',
    name: 'Sara Tadesse',
    subjects: ['English', 'Literature'],
    grades: [GradeLevel.GRADE_9, GradeLevel.GRADE_10],
    streams: [StreamType.GENERAL],
    consentPhoto: false, // Should show avatar
    averageRating: 3.9,
    totalRatings: 45,
    experienceYears: 5,
    cvUrl: '#',
    isActive: true
  },
  {
    id: 't_003',
    schoolId: 'sch_001',
    name: 'Kebede Michael',
    subjects: ['History', 'Civics'],
    grades: [GradeLevel.GRADE_11, GradeLevel.GRADE_12],
    streams: [StreamType.SOCIAL_SCIENCE],
    consentPhoto: true,
    photoUrl: 'https://picsum.photos/200/200?random=2',
    averageRating: 4.9,
    totalRatings: 200,
    experienceYears: 20,
    cvUrl: '#',
    isActive: true
  },
  
  // School 002 Teachers (Hawassa)
  {
    id: 't_005',
    schoolId: 'sch_002',
    name: 'Dawit Abraham',
    subjects: ['Biology', 'Chemistry'],
    grades: [GradeLevel.GRADE_9, GradeLevel.GRADE_10],
    streams: [StreamType.GENERAL],
    consentPhoto: true,
    photoUrl: 'https://picsum.photos/200/200?random=5',
    averageRating: 4.1,
    totalRatings: 32,
    experienceYears: 6,
    cvUrl: '#',
    isActive: true
  },
  {
    id: 't_006',
    schoolId: 'sch_002',
    name: 'Marta Yilma',
    subjects: ['English', 'Civics'],
    grades: [GradeLevel.GRADE_11, GradeLevel.GRADE_12],
    streams: [StreamType.SOCIAL_SCIENCE],
    consentPhoto: false,
    averageRating: 4.5,
    totalRatings: 88,
    experienceYears: 15,
    cvUrl: '#',
    isActive: true
  },

  // Demo School Teachers
  {
    id: 't_004',
    schoolId: 'sch_demo',
    name: 'Demo Teacher A',
    subjects: ['Chemistry'],
    grades: [GradeLevel.GRADE_11],
    streams: [StreamType.NATURAL_SCIENCE],
    consentPhoto: true,
    photoUrl: 'https://picsum.photos/200/200?random=3',
    averageRating: 2.5, // Low rating for analytics demo
    totalRatings: 10,
    experienceYears: 3,
    cvUrl: '#',
    isActive: true
  },
  {
    id: 't_007',
    schoolId: 'sch_demo',
    name: 'Demo Teacher B',
    subjects: ['Mathematics'],
    grades: [GradeLevel.GRADE_12],
    streams: [StreamType.NATURAL_SCIENCE],
    consentPhoto: false,
    averageRating: 4.7,
    totalRatings: 56,
    experienceYears: 10,
    cvUrl: '#',
    isActive: true
  }
];

const MOCK_STUDENT_ANALYTICS: StudentAnalytics = {
  studentId: 'std_123',
  gpa: 3.75,
  attendancePercentage: 94,
  classRank: 5,
  totalStudents: 145,
  history: [
    { term: 'Term 1', gpa: 3.5 },
    { term: 'Term 2', gpa: 3.6 },
    { term: 'Term 3', gpa: 3.7 },
    { term: 'Term 4', gpa: 3.75 },
  ],
  subjects: [
    { subject: 'Mathematics', score: 92, classAverage: 78, grade: 'A', trend: 'up' },
    { subject: 'Physics', score: 88, classAverage: 75, grade: 'A', trend: 'stable' },
    { subject: 'Chemistry', score: 85, classAverage: 72, grade: 'B', trend: 'down' },
    { subject: 'English', score: 90, classAverage: 82, grade: 'A', trend: 'up' },
    { subject: 'Biology', score: 95, classAverage: 80, grade: 'A', trend: 'up' },
    { subject: 'Civics', score: 89, classAverage: 85, grade: 'B', trend: 'stable' },
  ]
};

// --- API METHODS ---

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  getSchools: async (): Promise<School[]> => {
    await delay(500);
    return MOCK_SCHOOLS;
  },

  getSchoolById: async (id: string): Promise<School | undefined> => {
    await delay(300);
    return MOCK_SCHOOLS.find(s => s.id === id);
  },

  registerSchool: async (schoolData: Omit<School, 'id'>, adminUser: any): Promise<School> => {
    await delay(1000);
    const newSchool: School = {
      ...schoolData,
      id: `sch_${Date.now()}`
    };
    MOCK_SCHOOLS.push(newSchool);
    
    // Register the admin user for this school
    MOCK_STAFF_USERS.push({
      username: adminUser.username,
      password: adminUser.password,
      role: UserRole.ADMIN,
      name: 'School Admin',
      schoolId: newSchool.id
    });

    return newSchool;
  },

  // Student OTP Login Step 1: Request OTP
  requestOtp: async (phoneNumber: string, schoolId: string): Promise<{ success: boolean; message: string }> => {
    await delay(1000);
    console.log(`[Mock Backend] OTP sent to ${phoneNumber} for school ${schoolId}: 123456`);
    return { success: true, message: 'OTP sent. Valid for 60 seconds.' };
  },

  // Student OTP Login Step 2: Verify
  verifyOtp: async (phoneNumber: string, otp: string, schoolId: string): Promise<{ success: boolean; student?: Student; message?: string }> => {
    await delay(1000);
    if (otp === '123456') {
      return { 
        success: true, 
        student: {
          id: 'std_123',
          schoolId,
          phoneNumber,
          grade: GradeLevel.GRADE_11,
          stream: StreamType.NATURAL_SCIENCE
        } 
      };
    }
    return { success: false, message: 'Invalid OTP' };
  },

  // Get Teachers with Filters
  getTeachers: async (schoolId: string, grade?: GradeLevel, stream?: StreamType, subject?: string): Promise<Teacher[]> => {
    await delay(600);
    let filtered = MOCK_TEACHERS.filter(t => t.schoolId === schoolId);
    
    if (grade) {
      filtered = filtered.filter(t => t.grades.includes(grade));
    }
    if (stream) {
        // Simple stream filtering logic: 
        // If teacher has 'General', they show up for everyone in 9/10
        // If teacher matches specific stream, show them
        filtered = filtered.filter(t => t.streams.includes(stream) || t.streams.includes(StreamType.GENERAL));
    }
    if (subject) {
      filtered = filtered.filter(t => t.subjects.some(s => s.toLowerCase().includes(subject.toLowerCase())));
    }

    return filtered;
  },

  getTeacherById: async (id: string): Promise<Teacher | undefined> => {
    await delay(400);
    return MOCK_TEACHERS.find(t => t.id === id);
  },

  submitRating: async (teacherId: string, ratings: Record<RatingCriteria, number>, comment?: string): Promise<void> => {
    await delay(1000);
    console.log(`[Mock] Rating submitted for ${teacherId}`, ratings, comment);
    // In a real backend, we would recalculate averages here
  },

  // Admin/Director Login
  staffLogin: async (username: string, password: string, schoolId: string): Promise<{ success: boolean; user?: any; message?: string }> => {
      await delay(1000);
      
      const user = MOCK_STAFF_USERS.find(u => 
        u.username === username && 
        u.password === password && 
        u.schoolId === schoolId
      );

      if (user) {
          return { success: true, user: { id: `u_${Date.now()}`, name: user.name, role: user.role, schoolId } };
      }

      // Fallback for hardcoded original check if needed (maintained for backward compat with original prompt logic if any)
      if (username === 'admin' && password === 'admin') {
           // Allow generic admin login for ANY school if no specific user found (Mock Super Admin behavior for demo)
           return { success: true, user: { id: 'adm_1', name: 'Admin User', role: UserRole.ADMIN, schoolId } };
      }

      return { success: false, message: 'Invalid credentials' };
  },

  createStaffUser: async (staffData: { name: string, username: string, role: UserRole, schoolId: string }): Promise<void> => {
      await delay(800);
      MOCK_STAFF_USERS.push({
          ...staffData,
          password: 'password123' // Default password for demo
      });
      console.log(`[Mock] Created staff user:`, staffData);
  },

  // Analytics for Admin Dashboard
  getSchoolAnalytics: async (schoolId: string): Promise<any> => {
      await delay(800);
      return {
          averageByCriteria: {
             clarity: 4.2,
             management: 3.8,
             respect: 4.5,
             punctuality: 4.0,
             assessment: 4.1
          },
          recentComments: [
              { text: "Very helpful in lab sessions", date: "2 days ago" },
              { text: "Needs to speak louder", date: "5 days ago" }
          ],
          chartData: [
              { subject: "Physics", Teacher: 4.5, SchoolAvg: 4.0 },
              { subject: "Math", Teacher: 3.8, SchoolAvg: 3.9 },
              { subject: "English", Teacher: 4.2, SchoolAvg: 4.1 }
          ]
      };
  },

  getTeacherAnalytics: async (teacherId: string): Promise<any> => {
      await delay(600);
      // Generate random radar data
      return {
          chartData: [
             { subject: "Clarity", Teacher: 4.5, FullMark: 5 },
             { subject: "Punctuality", Teacher: 3.8, FullMark: 5 },
             { subject: "Knowledge", Teacher: 4.8, FullMark: 5 },
             { subject: "Engagement", Teacher: 4.2, FullMark: 5 },
             { subject: "Fairness", Teacher: 4.0, FullMark: 5 },
          ],
          recentComments: [
              { text: "Excellent explanations!", date: "1 week ago" },
              { text: "Sometimes late to class.", date: "2 weeks ago" }
          ]
      };
  },

  saveTeacher: async (teacher: Teacher): Promise<void> => {
      await delay(800);
      const index = MOCK_TEACHERS.findIndex(t => t.id === teacher.id);
      if (index >= 0) {
          MOCK_TEACHERS[index] = teacher;
      } else {
          teacher.id = `t_${Date.now()}`;
          MOCK_TEACHERS.push(teacher);
      }
  },

  toggleTeacherStatus: async (id: string): Promise<boolean> => {
      await delay(300);
      const t = MOCK_TEACHERS.find(t => t.id === id);
      if (t) {
          t.isActive = !t.isActive;
          return t.isActive;
      }
      return false;
  },

  getTopTeachers: async (schoolId: string): Promise<Teacher[]> => {
      await delay(500);
      return MOCK_TEACHERS
        .filter(t => t.schoolId === schoolId)
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, 3);
  },

  getStudentPerformance: async (studentId: string): Promise<StudentAnalytics> => {
      await delay(700);
      return MOCK_STUDENT_ANALYTICS;
  }
};