import { GradeLevel, School, StreamType, Textbook, Teacher, UserRole, RatingCriteria, Rating, Student, StudentAnalytics, ParentMessage } from '../types';

// --- PERSISTENCE LAYER ---
// These keys are used to store data in the browser's LocalStorage
const STORAGE_KEYS = {
  SCHOOLS: 'NT_CYBER_SCHOOLS',
  USERS: 'NT_CYBER_USERS',
  TEACHERS: 'NT_CYBER_TEACHERS',
  STUDENTS: 'NT_CYBER_STUDENTS',
  TEXTBOOKS: 'NT_CYBER_TEXTBOOKS',
  ANALYTICS: 'NT_CYBER_ANALYTICS',
  MESSAGES: 'NT_CYBER_MESSAGES',
  RATINGS: 'NT_CYBER_RATINGS'
};

// Helper to load data from storage or return default
const loadData = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    console.warn(`Failed to load ${key}`, e);
    return fallback;
  }
};

// Helper to save data to storage
const saveData = (key: string, data: any) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Failed to save ${key}`, e);
  }
};

// --- DEFAULT SEED DATA ---

const DEFAULT_SCHOOLS: School[] = [
  { id: 'sch_001', name: 'Bole High School', region: 'Addis Ababa', subscriptionActive: true, plan: 'premium' },
  { id: 'sch_002', name: 'Hawassa Secondary', region: 'Sidama', subscriptionActive: true, plan: 'free' },
  { id: 'sch_demo', name: 'NT-CYBER Demo School', region: 'Virtual', subscriptionActive: false, plan: 'free' },
];

interface MockUser {
  username: string;
  password: string;
  role: UserRole;
  name: string;
  schoolId: string;
  id?: string;
}

const DEFAULT_STAFF_USERS: MockUser[] = [
  { username: 'admin', password: 'password', role: UserRole.ADMIN, name: 'Admin User', schoolId: 'sch_001' },
  { username: 'Nati', password: '1221', role: UserRole.ADMIN, name: 'Nati (Admin)', schoolId: 'sch_001' },
  { username: 'director', password: '1221', role: UserRole.DIRECTOR, name: 'School Director', schoolId: 'sch_001' },
  { username: 'teacher', password: 'password', role: UserRole.TEACHER, name: 'Abebe Bikila', schoolId: 'sch_001', id: 't_001' },
  { username: 'Nati', password: '1221', role: UserRole.ADMIN, name: 'Nati (Admin)', schoolId: 'sch_002' },
  { username: 'admin', password: 'password', role: UserRole.ADMIN, name: 'Admin User', schoolId: 'sch_demo' },
  { username: 'Nati', password: '1221', role: UserRole.ADMIN, name: 'Nati (Admin)', schoolId: 'sch_demo' },
];

const DEFAULT_TEACHERS: Teacher[] = [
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
    consentPhoto: false,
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
  {
    id: 't_004',
    schoolId: 'sch_demo',
    name: 'Demo Teacher A',
    subjects: ['Chemistry'],
    grades: [GradeLevel.GRADE_11],
    streams: [StreamType.NATURAL_SCIENCE],
    consentPhoto: true,
    photoUrl: 'https://picsum.photos/200/200?random=3',
    averageRating: 2.5,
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

const DEFAULT_STUDENTS: Student[] = [
  { id: 'std_123', name: 'Yared Kebede', schoolId: 'sch_001', email: 'yared@school.edu.et', grade: GradeLevel.GRADE_11, stream: StreamType.NATURAL_SCIENCE, section: 'A' },
  { id: 'std_124', name: 'Hanna Alemu', schoolId: 'sch_001', email: 'hanna@school.edu.et', grade: GradeLevel.GRADE_11, stream: StreamType.NATURAL_SCIENCE, section: 'B' },
  { id: 'std_125', name: 'Bereket Tesfaye', schoolId: 'sch_001', email: 'bereket@school.edu.et', grade: GradeLevel.GRADE_11, stream: StreamType.SOCIAL_SCIENCE, section: 'A' },
  { id: 'std_126', name: 'Tigist Assefa', schoolId: 'sch_001', email: 'tigist@school.edu.et', grade: GradeLevel.GRADE_12, stream: StreamType.NATURAL_SCIENCE, section: 'C' },
];

const DEFAULT_TEXTBOOKS: Textbook[] = [
    {
        id: 'tb_1',
        schoolId: 'sch_001',
        title: 'Grade 9 Mathematics Student Textbook',
        subject: 'Mathematics',
        grade: GradeLevel.GRADE_9,
        fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
        fileSize: '15 MB',
        uploadDate: '2024-01-15'
    },
    {
        id: 'tb_2',
        schoolId: 'sch_001',
        title: 'Grade 10 Physics Student Textbook',
        subject: 'Physics',
        grade: GradeLevel.GRADE_10,
        fileUrl: '#',
        fileSize: '22 MB',
        uploadDate: '2024-01-20'
    },
    {
        id: 'tb_3',
        schoolId: 'sch_001',
        title: 'Grade 11 English for Ethiopia',
        subject: 'English',
        grade: GradeLevel.GRADE_11,
        fileUrl: '#',
        fileSize: '18 MB',
        uploadDate: '2024-02-05'
    },
    {
        id: 'tb_4',
        schoolId: 'sch_001',
        title: 'Grade 12 Chemistry (Natural Science)',
        subject: 'Chemistry',
        grade: GradeLevel.GRADE_12,
        stream: StreamType.NATURAL_SCIENCE,
        fileUrl: '#',
        fileSize: '25 MB',
        uploadDate: '2024-02-10'
    },
    {
        id: 'tb_5',
        schoolId: 'sch_001',
        title: 'Grade 12 History (Social Science)',
        subject: 'History',
        grade: GradeLevel.GRADE_12,
        stream: StreamType.SOCIAL_SCIENCE,
        fileUrl: '#',
        fileSize: '12 MB',
        uploadDate: '2024-02-12'
    }
];

// Single mock analytics record for demo purposes
const DEFAULT_STUDENT_ANALYTICS: StudentAnalytics = {
  studentId: 'std_123',
  gpa: 3.75,
  attendancePercentage: 94,
  classRank: 5,
  totalStudents: 145,
  subjects: [
    { subject: 'Mathematics', score: 92, classAverage: 78, grade: 'A', trend: 'up' },
    { subject: 'Physics', score: 88, classAverage: 75, grade: 'A', trend: 'stable' },
    { subject: 'Chemistry', score: 85, classAverage: 72, grade: 'B', trend: 'down' },
    { subject: 'English', score: 90, classAverage: 82, grade: 'A', trend: 'up' },
    { subject: 'Biology', score: 95, classAverage: 80, grade: 'A', trend: 'up' },
    { subject: 'Civics', score: 89, classAverage: 85, grade: 'B', trend: 'stable' },
  ],
  history: [
    { term: 'Term 1', gpa: 3.5 },
    { term: 'Term 2', gpa: 3.6 },
    { term: 'Term 3', gpa: 3.7 },
    { term: 'Term 4', gpa: 3.75 },
  ]
};

const DEFAULT_PARENT_MESSAGES: ParentMessage[] = [
    { id: 'pm_1', teacherId: 't_001', parentId: 'p_1', studentName: 'Yared K.', message: "Please provide more exercises on Newton's laws. He is finding it a bit difficult.", date: '2024-03-01' },
    { id: 'pm_2', teacherId: 't_001', parentId: 'p_2', message: 'Thank you for your dedication! We really appreciate the extra lab hours.', date: '2024-03-05' }
];

// --- INITIALIZE ACTIVE STATE FROM STORAGE ---
let MOCK_SCHOOLS = loadData(STORAGE_KEYS.SCHOOLS, DEFAULT_SCHOOLS);
let MOCK_STAFF_USERS = loadData(STORAGE_KEYS.USERS, DEFAULT_STAFF_USERS);
let MOCK_TEACHERS = loadData(STORAGE_KEYS.TEACHERS, DEFAULT_TEACHERS);
let MOCK_STUDENTS = loadData(STORAGE_KEYS.STUDENTS, DEFAULT_STUDENTS);
let MOCK_TEXTBOOKS = loadData(STORAGE_KEYS.TEXTBOOKS, DEFAULT_TEXTBOOKS);
let MOCK_STUDENT_ANALYTICS = loadData(STORAGE_KEYS.ANALYTICS, DEFAULT_STUDENT_ANALYTICS);
let MOCK_PARENT_MESSAGES = loadData(STORAGE_KEYS.MESSAGES, DEFAULT_PARENT_MESSAGES);
let MOCK_RATINGS = loadData(STORAGE_KEYS.RATINGS, [] as Rating[]); // Ratings persist now

// --- API METHODS ---

// Simulate network delay to feel like a real backend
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
    await delay(2000); 
    const newSchool: School = {
      ...schoolData,
      id: `sch_${Date.now()}`
    };
    MOCK_SCHOOLS.push(newSchool);
    saveData(STORAGE_KEYS.SCHOOLS, MOCK_SCHOOLS);
    
    // Register the admin user for this school
    MOCK_STAFF_USERS.push({
      username: adminUser.username,
      password: adminUser.password,
      role: UserRole.ADMIN,
      name: 'School Admin',
      schoolId: newSchool.id
    });
    saveData(STORAGE_KEYS.USERS, MOCK_STAFF_USERS);

    return newSchool;
  },

  // Student OTP Login Step 1: Request OTP
  requestOtp: async (identifier: string, schoolId: string): Promise<{ success: boolean; message: string }> => {
    await delay(1000);
    console.log(`[Mock Backend] OTP sent to ${identifier} for school ${schoolId}: 123456`);
    return { success: true, message: `OTP sent to ${identifier}. Valid for 60 seconds.` };
  },

  // Student OTP Login Step 2: Verify
  verifyOtp: async (identifier: string, otp: string, schoolId: string, isParent: boolean = false): Promise<{ success: boolean; student?: Student; parentName?: string; message?: string }> => {
    await delay(1000);
    if (otp === '123456') {
      // Look up student in mock DB
      const student = MOCK_STUDENTS.find(s => s.schoolId === schoolId && s.email === identifier);

      if (student) {
        if (isParent) {
            return {
                success: true,
                student: student,
                parentName: `Parent of ${student.name}`
            };
        }
        return { success: true, student };
      }
      
      // Fallback for demo flow: auto-create student if valid OTP but not found
      // This ensures the "Invalid OTP" error doesn't block demo users
      const fallback: Student = {
          id: `std_${Date.now()}`,
          name: 'Guest Student',
          schoolId,
          email: identifier,
          grade: GradeLevel.GRADE_11,
          stream: StreamType.NATURAL_SCIENCE,
          section: 'A'
      };
      MOCK_STUDENTS.push(fallback);
      saveData(STORAGE_KEYS.STUDENTS, MOCK_STUDENTS);
      
      if (isParent) {
          return {
              success: true,
              student: fallback,
              parentName: 'Parent'
          };
      }
      return { success: true, student: fallback };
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
    
    // Create new rating record
    const newRating: Rating = {
        id: `r_${Date.now()}`,
        teacherId,
        studentIdHash: 'anonymous_hash', // Simulated encryption
        scores: ratings,
        averageScore: Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length,
        timestamp: new Date(),
        term: 'Term 1',
        comment
    };
    MOCK_RATINGS.push(newRating);
    saveData(STORAGE_KEYS.RATINGS, MOCK_RATINGS);

    // Update Teacher Average
    const teacher = MOCK_TEACHERS.find(t => t.id === teacherId);
    if (teacher) {
        const teacherRatings = MOCK_RATINGS.filter(r => r.teacherId === teacherId);
        // Recalculate average
        const totalAvg = teacherRatings.reduce((sum, r) => sum + r.averageScore, 0) / teacherRatings.length;
        
        teacher.averageRating = parseFloat(totalAvg.toFixed(1));
        teacher.totalRatings = teacherRatings.length;
        
        // Save updated teachers list
        saveData(STORAGE_KEYS.TEACHERS, MOCK_TEACHERS);
    }
    console.log(`[Mock] Rating saved for ${teacherId}`);
  },

  // Staff Login (Admin, Director, Teacher)
  staffLogin: async (username: string, password: string, schoolId: string): Promise<{ success: boolean; user?: any; message?: string }> => {
      await delay(1000);
      
      const user = MOCK_STAFF_USERS.find(u => 
        u.username === username && 
        u.password === password && 
        u.schoolId === schoolId
      );

      if (user) {
          return { success: true, user: { id: user.id || `u_${Date.now()}`, name: user.name, role: user.role, schoolId } };
      }
      
      return { success: false, message: 'Invalid credentials' };
  },

  // Get teacher account details for management
  getTeacherAccount: async (teacherId: string): Promise<{ username: string } | null> => {
      await delay(300);
      const user = MOCK_STAFF_USERS.find(u => u.id === teacherId);
      return user ? { username: user.username } : null;
  },

  createStaffUser: async (staffData: { name: string, username: string, role: UserRole, schoolId: string, password?: string, id?: string }): Promise<void> => {
      await delay(800);
      
      // Find existing by ID (preferred) or Username
      let existingIdx = -1;
      if (staffData.id) {
          existingIdx = MOCK_STAFF_USERS.findIndex(u => u.id === staffData.id);
      }
      if (existingIdx === -1) {
           existingIdx = MOCK_STAFF_USERS.findIndex(u => u.username === staffData.username && u.schoolId === staffData.schoolId);
      }

      if (existingIdx !== -1) {
          // Update existing user
          const existing = MOCK_STAFF_USERS[existingIdx];
          MOCK_STAFF_USERS[existingIdx] = {
              ...existing,
              ...staffData,
              password: staffData.password ? staffData.password : existing.password // Keep old password if not changed
          };
      } else {
          // Create new user
          const newUser: MockUser = {
              username: staffData.username,
              name: staffData.name,
              role: staffData.role,
              schoolId: staffData.schoolId,
              id: staffData.id,
              password: staffData.password || 'password123'
          };
          MOCK_STAFF_USERS.push(newUser);
      }
      saveData(STORAGE_KEYS.USERS, MOCK_STAFF_USERS);
  },

  revokeStaffAccess: async (teacherId: string): Promise<void> => {
      await delay(500);
      const index = MOCK_STAFF_USERS.findIndex(u => u.id === teacherId);
      if (index !== -1) {
          MOCK_STAFF_USERS.splice(index, 1);
          saveData(STORAGE_KEYS.USERS, MOCK_STAFF_USERS);
      }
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
      // Retrieve recent comments from MOCK_RATINGS filtered by teacherId
      const comments = MOCK_RATINGS
         .filter(r => r.teacherId === teacherId && r.comment)
         .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
         .slice(0, 5)
         .map(r => ({ text: r.comment, date: new Date(r.timestamp).toLocaleDateString() }));

      // Default fallback comments if none exist
      const displayComments = comments.length > 0 ? comments : [
          { text: "Excellent explanations!", date: "1 week ago" },
          { text: "Sometimes late to class.", date: "2 weeks ago" }
      ];

      return {
          chartData: [
             { subject: "Clarity", Teacher: 4.5, FullMark: 5 },
             { subject: "Punctuality", Teacher: 3.8, FullMark: 5 },
             { subject: "Knowledge", Teacher: 4.8, FullMark: 5 },
             { subject: "Engagement", Teacher: 4.2, FullMark: 5 },
             { subject: "Fairness", Teacher: 4.0, FullMark: 5 },
          ],
          recentComments: displayComments
      };
  },

  saveTeacher: async (teacher: Teacher): Promise<Teacher> => {
      await delay(800);
      const index = MOCK_TEACHERS.findIndex(t => t.id === teacher.id);
      if (index >= 0) {
          MOCK_TEACHERS[index] = teacher;
      } else {
          const newTeacher = { ...teacher, id: teacher.id || `t_${Date.now()}` };
          MOCK_TEACHERS.push(newTeacher);
          teacher = newTeacher;
      }
      saveData(STORAGE_KEYS.TEACHERS, MOCK_TEACHERS);
      return teacher;
  },

  toggleTeacherStatus: async (id: string): Promise<boolean> => {
      await delay(300);
      const t = MOCK_TEACHERS.find(t => t.id === id);
      if (t) {
          t.isActive = !t.isActive;
          saveData(STORAGE_KEYS.TEACHERS, MOCK_TEACHERS);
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
  },
  
  // Textbook APIs
  getTextbooks: async (schoolId: string): Promise<Textbook[]> => {
      await delay(600);
      return MOCK_TEXTBOOKS; 
  },
  
  addTextbook: async (textbook: Omit<Textbook, 'id' | 'uploadDate'>): Promise<void> => {
      await delay(1000);
      const newBook: Textbook = {
          ...textbook,
          id: `tb_${Date.now()}`,
          uploadDate: new Date().toISOString().split('T')[0]
      };
      MOCK_TEXTBOOKS.push(newBook);
      saveData(STORAGE_KEYS.TEXTBOOKS, MOCK_TEXTBOOKS);
  },

  // Student CRUD APIs for Admin
  getStudents: async (schoolId: string): Promise<Student[]> => {
      await delay(500);
      return MOCK_STUDENTS.filter(s => s.schoolId === schoolId);
  },

  saveStudent: async (student: Student): Promise<Student> => {
      await delay(500);
      const index = MOCK_STUDENTS.findIndex(s => s.id === student.id);
      if (index >= 0) {
          MOCK_STUDENTS[index] = student;
      } else {
          const newStudent = { ...student, id: student.id || `std_${Date.now()}` };
          MOCK_STUDENTS.push(newStudent);
          student = newStudent;
      }
      saveData(STORAGE_KEYS.STUDENTS, MOCK_STUDENTS);
      return student;
  },

  deleteStudent: async (id: string): Promise<void> => {
      await delay(500);
      MOCK_STUDENTS = MOCK_STUDENTS.filter(s => s.id !== id);
      saveData(STORAGE_KEYS.STUDENTS, MOCK_STUDENTS);
  },

  // Teacher Result Submission APIs
  getStudentsForTeacher: async (schoolId: string): Promise<any[]> => {
      await delay(500);
      return MOCK_STUDENTS.filter(s => s.schoolId === schoolId);
  },

  postStudentResult: async (studentId: string, subject: string, score: number): Promise<void> => {
      await delay(800);
      // Simulate updating analytics
      const existingSub = MOCK_STUDENT_ANALYTICS.subjects.find(s => s.subject === subject);
      if (existingSub) {
          existingSub.score = score;
          existingSub.grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
      } else {
          MOCK_STUDENT_ANALYTICS.subjects.push({
              subject,
              score,
              classAverage: 75,
              grade: score >= 90 ? 'A' : 'B',
              trend: 'stable'
          });
      }
      saveData(STORAGE_KEYS.ANALYTICS, MOCK_STUDENT_ANALYTICS);
  },

  submitParentFeedback: async (parentId: string, teacherId: string, message: string): Promise<void> => {
    await delay(1000);
    MOCK_PARENT_MESSAGES.push({
        id: `pm_${Date.now()}`,
        teacherId,
        parentId,
        studentName: 'Parent', // Simplified for mock
        message,
        date: new Date().toISOString().split('T')[0]
    });
    saveData(STORAGE_KEYS.MESSAGES, MOCK_PARENT_MESSAGES);
  },

  getTeacherMessages: async (teacherId: string): Promise<ParentMessage[]> => {
      await delay(600);
      return MOCK_PARENT_MESSAGES.filter(m => m.teacherId === teacherId);
  }
};