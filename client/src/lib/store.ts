import { create } from "zustand";
import { persist } from "zustand/middleware";

// --- Types ---

export type Role = "student" | "admin";
export type Level = "A1" | "A2" | "B1";
export type AttendanceStatus = "present" | "absent" | "pending";

export interface User {
  id: string;
  fullName: string;
  email?: string;
  password: string;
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
  date: string;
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
    id: "admin-ksolomon",
    fullName: "Ksolomon",
    email: "ksolomon910@gmail.com",
    password: "124578",
    role: "admin",
    isActive: true,
  },
  {
    id: "s1",
    fullName: "Hans Mueller",
    email: "hans@test.com",
    password: "password123",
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
    password: "password123",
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
    email: "lukas@test.com",
    password: "password123",
    role: "student",
    level: "A1",
    cohort: "WS 2025/26",
    groupId: "g1",
    isActive: true,
    attendancePercentage: 40,
  },
  {
    id: "s4",
    fullName: "Maria Weber",
    email: "maria@test.com",
    password: "password123",
    role: "student",
    level: "A2",
    cohort: "WS 2025/26",
    groupId: "g2",
    isActive: true,
    attendancePercentage: 100,
  },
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
    date: new Date(Date.now() - 86400000).toISOString(),
    title: "Introduction & Greetings",
    description: "Basics of German pronunciation and greetings.",
    mainLink: "https://zoom.us/j/123456789",
    resources: [
      { id: "r1", type: "pdf", title: "Slides A1-01", url: "#" },
      { id: "r2", type: "link", title: "Practice Video", url: "https://youtube.com" },
    ],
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

  login: (emailOrId: string, password: string, role: Role) => boolean;
  logout: () => void;
  registerStudent: (user: Omit<User, "id" | "role" | "isActive" | "groupId">) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  setAttendance: (lessonId: string, studentId: string, status: AttendanceStatus) => void;
  saveLessonAttendance: (lessonId: string, updates: { studentId: string; status: AttendanceStatus }[]) => void;
  addLesson: (lesson: Omit<Lesson, "id">) => void;
  deleteLesson: (id: string) => void;
  
  getGroupForStudent: (studentId: string) => BuddyGroup | undefined;
  getLessonsForCohort: (level: Level, cohort: string) => Lesson[];
  getAttendanceForStudent: (studentId: string) => number;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: INITIAL_USERS,
      groups: INITIAL_GROUPS,
      lessons: INITIAL_LESSONS,
      attendance: INITIAL_ATTENDANCE,
      cohorts: INITIAL_COHORTS,

      login: (emailOrId, password, role) => {
        const user = get().users.find(u => 
          (u.email === emailOrId || u.id === emailOrId) && 
          u.role === role &&
          u.password === password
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
        let groupId: string | undefined;
        const existingGroups = get().groups.filter(
          g => g.level === userData.level && g.cohort === userData.cohort
        );
        
        const openGroup = existingGroups.find(g => g.studentIds.length < 5);
        
        if (openGroup) {
          groupId = openGroup.id;
          set(state => ({
            groups: state.groups.map(g => 
              g.id === openGroup.id 
                ? { ...g, studentIds: [...g.studentIds, newId] }
                : g
            )
          }));
        } else {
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
        set({ currentUser: newUser });
      },

      updateUser: (id, data) => {
        set(state => ({
          users: state.users.map(u => u.id === id ? { ...u, ...data } : u)
        }));
      },

      setAttendance: (lessonId, studentId, status) => {
        get().saveLessonAttendance(lessonId, [{ studentId, status }]);
      },

      saveLessonAttendance: (lessonId, updates) => {
        set((state) => {
          let newAttendance = [...state.attendance];
          
          updates.forEach(({ studentId, status }) => {
            const existingIndex = newAttendance.findIndex(a => a.lessonId === lessonId && a.studentId === studentId);
            if (existingIndex >= 0) {
              newAttendance[existingIndex] = { ...newAttendance[existingIndex], status };
            } else {
              newAttendance.push({
                id: `a-${Date.now()}-${Math.random()}`,
                lessonId,
                studentId,
                status
              });
            }
          });
          
          const updatedUsers = [...state.users];
          
          updates.forEach(({ studentId }) => {
            const studentIndex = updatedUsers.findIndex(u => u.id === studentId);
            if (studentIndex === -1) return;
            
            const student = updatedUsers[studentIndex];
            
            const studentLessons = state.lessons
                .filter(l => l.level === student.level && l.cohort === student.cohort)
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                
            const studentRecords = newAttendance.filter(a => a.studentId === studentId);
            
            const now = new Date();
            const pastLessons = studentLessons.filter(l => new Date(l.date) <= now);
            
            const presentCount = studentRecords.filter(a => 
                 a.status === 'present' && pastLessons.some(pl => pl.id === a.lessonId)
            ).length;
            
            const totalScorable = pastLessons.length;
            const percentage = totalScorable > 0 ? Math.round((presentCount / totalScorable) * 100) : 100;
            
            updatedUsers[studentIndex] = { ...student, attendancePercentage: percentage };
            
            if (pastLessons.length >= 5) {
               const last5 = pastLessons.slice(-5);
               const last5Attendance = last5.map(l => {
                  const rec = studentRecords.find(r => r.lessonId === l.id);
                  return rec?.status === 'present';
               });
               
               const presentInLast5 = last5Attendance.filter(p => p).length;
               if (presentInLast5 === 0) {
                 updatedUsers[studentIndex].isActive = false;
                 updatedUsers[studentIndex].droppedReason = "low attendance";
                 updatedUsers[studentIndex].groupId = undefined;
               }
            }
          });

          const droppedStudentIds = updatedUsers
            .filter(u => !u.isActive && u.droppedReason === "low attendance")
            .map(u => u.id);

          const updatedGroups = state.groups.map(g => ({
            ...g,
            studentIds: g.studentIds.filter(sid => !droppedStudentIds.includes(sid))
          }));

          return { attendance: newAttendance, users: updatedUsers, groups: updatedGroups };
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
        const user = get().users.find(u => u.id === studentId);
        return user?.attendancePercentage || 0;
      }
    }),
    {
      name: "plh-store",
      version: 1,
    }
  )
);
