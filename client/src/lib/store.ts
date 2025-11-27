import { create } from "zustand";

// --- Types ---

export type Role = "student" | "admin";
export type Level = "A1" | "A2" | "B1";
export type AttendanceStatus = "present" | "absent" | "pending";

export interface User {
  id: string;
  fullName: string;
  email?: string;
  role: Role;
  level?: Level;
  cohort?: string;
  groupId?: string;
  isActive: boolean;
  droppedReason?: string;
  attendancePercentage?: number;
}

export interface BuddyGroup {
  id: string;
  name: string;
  level: Level;
  cohort: string;
  studentIds: string[];
}

export interface Lesson {
  id: string;
  level: Level;
  cohort: string;
  date: string; // ISO string
  title: string;
  description: string;
  mainLink: string;
  resources: LessonResource[];
}

export interface LessonResource {
  id: string;
  type: "pdf" | "link";
  title: string;
  url: string;
}

export interface AttendanceRecord {
  id: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus;
}

// --- Mock Data ---

const INITIAL_COHORTS = ["WS 2025/26", "SS 2025"];

const INITIAL_USERS: User[] = [
  {
    id: "admin1",
    fullName: "Administrator",
    email: "admin@example.com",
    role: "admin",
    isActive: true,
  },
  {
    id: "s1",
    fullName: "Hans Mueller",
    email: "hans@test.com",
    role: "student",
    level: "A1",
    cohort: "WS 2025/26",
    groupId: "g1",
    isActive: true,
    attendancePercentage: 95,
  },
  {
    id: "s2",
    fullName: "Sophie Wagner",
    email: "sophie@test.com",
    role: "student",
    level: "A1",
    cohort: "WS 2025/26",
    groupId: "g1",
    isActive: true,
    attendancePercentage: 80,
  },
  {
    id: "s3",
    fullName: "Lukas Schmidt",
    role: "student",
    level: "A1",
    cohort: "WS 2025/26",
    groupId: "g1",
    isActive: true,
    attendancePercentage: 40, // Risk
  },
  {
    id: "s4",
    fullName: "Maria Weber",
    email: "maria@test.com",
    role: "student",
    level: "A2",
    cohort: "WS 2025/26",
    groupId: "g2",
    isActive: true,
    attendancePercentage: 100,
  },
  {
    id: "s5",
    fullName: "Inactive Student",
    email: "inactive@test.com",
    role: "student",
    level: "A1",
    cohort: "WS 2025/26",
    groupId: undefined,
    isActive: false,
    droppedReason: "low attendance",
  }
];

const INITIAL_GROUPS: BuddyGroup[] = [
  {
    id: "g1",
    name: "A1-G1",
    level: "A1",
    cohort: "WS 2025/26",
    studentIds: ["s1", "s2", "s3"],
  },
  {
    id: "g2",
    name: "A2-G1",
    level: "A2",
    cohort: "WS 2025/26",
    studentIds: ["s4"],
  },
];

const INITIAL_LESSONS: Lesson[] = [
  {
    id: "l1",
    level: "A1",
    cohort: "WS 2025/26",
    date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    title: "Introduction & Greetings",
    description: "Basics of German pronunciation and greetings.",
    mainLink: "https://zoom.us/j/123456789",
    resources: [
      { id: "r1", type: "pdf", title: "Slides A1-01", url: "#" },
      { id: "r2", type: "link", title: "Practice Video", url: "https://youtube.com" },
    ],
  },
  {
    id: "l2",
    level: "A1",
    cohort: "WS 2025/26",
    date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    title: "Trennbare Verben",
    description: "Understanding separable verbs in German sentence structure.",
    mainLink: "https://zoom.us/j/987654321",
    resources: [
      { id: "r3", type: "pdf", title: "Worksheet 2.pdf", url: "#" },
    ],
  },
  {
    id: "l3",
    level: "A2",
    cohort: "WS 2025/26",
    date: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
    title: "Past Tense (Perfekt)",
    description: "Talking about the past.",
    mainLink: "https://zoom.us/j/555555555",
    resources: [],
  },
];

const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: "a1", lessonId: "l1", studentId: "s1", status: "present" },
  { id: "a2", lessonId: "l1", studentId: "s2", status: "present" },
  { id: "a3", lessonId: "l1", studentId: "s3", status: "absent" },
];

// --- Store ---

interface AppState {
  currentUser: User | null;
  users: User[];
  groups: BuddyGroup[];
  lessons: Lesson[];
  attendance: AttendanceRecord[];
  cohorts: string[];

  // Actions
  login: (emailOrId: string, role: Role) => boolean;
  logout: () => void;
  registerStudent: (user: Omit<User, "id" | "role" | "isActive" | "groupId">) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  setAttendance: (lessonId: string, studentId: string, status: AttendanceStatus) => void;
  addLesson: (lesson: Omit<Lesson, "id">) => void;
  deleteLesson: (id: string) => void;
  
  // Helpers
  getGroupForStudent: (studentId: string) => BuddyGroup | undefined;
  getLessonsForCohort: (level: Level, cohort: string) => Lesson[];
  getAttendanceForStudent: (studentId: string) => number; // returns %
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null, // Start logged out
  users: INITIAL_USERS,
  groups: INITIAL_GROUPS,
  lessons: INITIAL_LESSONS,
  attendance: INITIAL_ATTENDANCE,
  cohorts: INITIAL_COHORTS,

  login: (emailOrId, role) => {
    const user = get().users.find(u => 
      (u.email === emailOrId || u.id === emailOrId) && u.role === role
    );
    if (user && user.isActive) {
      set({ currentUser: user });
      return true;
    }
    return false;
  },

  logout: () => set({ currentUser: null }),

  registerStudent: (userData) => {
    const newId = `s${Date.now()}`;
    // Auto-assign group logic (simplified)
    let groupId: string | undefined;
    const existingGroups = get().groups.filter(
      g => g.level === userData.level && g.cohort === userData.cohort
    );
    
    const openGroup = existingGroups.find(g => g.studentIds.length < 5);
    
    if (openGroup) {
      groupId = openGroup.id;
      // Update group
      set(state => ({
        groups: state.groups.map(g => 
          g.id === openGroup.id 
            ? { ...g, studentIds: [...g.studentIds, newId] }
            : g
        )
      }));
    } else {
      // Create new group
      const newGroupId = `g${Date.now()}`;
      const groupName = `${userData.level}-G${existingGroups.length + 1}`;
      groupId = newGroupId;
      set(state => ({
        groups: [...state.groups, {
          id: newGroupId,
          name: groupName,
          level: userData.level!,
          cohort: userData.cohort!,
          studentIds: [newId]
        }]
      }));
    }

    const newUser: User = {
      ...userData,
      id: newId,
      role: "student",
      isActive: true,
      groupId,
      attendancePercentage: 0,
    };

    set(state => ({ users: [...state.users, newUser] }));
    set({ currentUser: newUser }); // Auto login
  },

  updateUser: (id, data) => {
    set(state => ({
      users: state.users.map(u => u.id === id ? { ...u, ...data } : u)
    }));
  },

  setAttendance: (lessonId, studentId, status) => {
    set(state => {
      const existing = state.attendance.find(a => a.lessonId === lessonId && a.studentId === studentId);
      let newAttendance = [...state.attendance];
      
      if (existing) {
        newAttendance = newAttendance.map(a => 
          a.lessonId === lessonId && a.studentId === studentId 
            ? { ...a, status } 
            : a
        );
      } else {
        newAttendance.push({
          id: `a${Date.now()}-${Math.random()}`,
          lessonId,
          studentId,
          status
        });
      }
      
      // Recalculate percentage for student... (simplified for mock)
      // Real app would trigger a specialized calculation function
      
      return { attendance: newAttendance };
    });
  },

  addLesson: (lessonData) => {
    set(state => ({
      lessons: [...state.lessons, { ...lessonData, id: `l${Date.now()}` }]
    }));
  },

  deleteLesson: (id) => {
    set(state => ({
      lessons: state.lessons.filter(l => l.id !== id)
    }));
  },

  getGroupForStudent: (studentId) => {
    return get().groups.find(g => g.studentIds.includes(studentId));
  },

  getLessonsForCohort: (level, cohort) => {
    return get().lessons
      .filter(l => l.level === level && l.cohort === cohort)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  getAttendanceForStudent: (studentId) => {
    // In a real app this would be calculated from the records
    // For now we just return the static property or calculate dynamically
    const user = get().users.find(u => u.id === studentId);
    return user?.attendancePercentage || 0;
  }
}));
