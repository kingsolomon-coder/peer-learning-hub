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

export interface LessonResource {
  id: string;
  type: "pdf" | "link";
  title: string;
  url: string;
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

export interface AttendanceRecord {
  id: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus;
}

// --- Initial data ---

const INITIAL_COHORTS: string[] = ["WS 2025/26"];

// Only Solomon as hard-coded admin; no fake students.
const INITIAL_USERS: User[] = [
  {
    id: "admin-ksolomon",
    fullName: "Solomon (Admin)",
    email: "ksolomon910@gmail.com",
    password: "124578",
    role: "admin",
    isActive: true,
    attendancePercentage: 100,
  },
];

// Start with no groups or lessons – everything is created by real usage.
const INITIAL_GROUPS: BuddyGroup[] = [];
const INITIAL_LESSONS: Lesson[] = [];
const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

// --- Store shape ---

interface AppState {
  currentUser: User | null;
  users: User[];
  groups: BuddyGroup[];
  lessons: Lesson[];
  attendance: AttendanceRecord[];
  cohorts: string[];

  login: (emailOrId: string, password: string, role: Role) => boolean;
  logout: () => void;
  registerStudent: (
    user: Omit<
      User,
      | "id"
      | "role"
      | "isActive"
      | "groupId"
      | "attendancePercentage"
      | "droppedReason"
    >,
  ) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  setAttendance: (
    lessonId: string,
    studentId: string,
    status: AttendanceStatus,
  ) => void;
  saveLessonAttendance: (
    lessonId: string,
    updates: { studentId: string; status: AttendanceStatus }[],
  ) => void;
  addLesson: (lesson: Omit<Lesson, "id">) => void;
  deleteLesson: (id: string) => void;

  getGroupForStudent: (studentId: string) => BuddyGroup | undefined;
  getLessonsForCohort: (level: Level, cohort: string) => Lesson[];
  getAttendanceForStudent: (studentId: string) => number;
}

// --- Store implementation ---

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: INITIAL_USERS,
      groups: INITIAL_GROUPS,
      lessons: INITIAL_LESSONS,
      attendance: INITIAL_ATTENDANCE,
      cohorts: INITIAL_COHORTS,

      // Login by email or student ID + role
      login: (emailOrId, password, role) => {
        const user = get().users.find(
          (u) =>
            (u.email === emailOrId || u.id === emailOrId) &&
            u.role === role &&
            u.password === password,
        );

        if (user && user.isActive) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },

      logout: () => set({ currentUser: null }),

      // Register a new student and auto-assign them to a group of max 5
      registerStudent: (userData) => {
        const newId = `s${Date.now()}`;

        // Find existing groups for this level + cohort
        const existingGroups = get().groups.filter(
          (g) => g.level === userData.level && g.cohort === userData.cohort,
        );

        // Try to put them into an open group (< 5 members)
        let groupId: string | undefined;
        const openGroup = existingGroups.find((g) => g.studentIds.length < 5);

        if (openGroup) {
          groupId = openGroup.id;
          set((state) => ({
            groups: state.groups.map((g) =>
              g.id === openGroup.id
                ? { ...g, studentIds: [...g.studentIds, newId] }
                : g,
            ),
          }));
        } else {
          // Create a new group
          const newGroupId = `g${Date.now()}`;
          const groupName = `${userData.level}-G${existingGroups.length + 1}`;
          groupId = newGroupId;

          const newGroup: BuddyGroup = {
            id: newGroupId,
            name: groupName,
            level: userData.level!,
            cohort: userData.cohort!,
            studentIds: [newId],
          };

          set((state) => ({
            groups: [...state.groups, newGroup],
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

        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
        }));
      },

      updateUser: (id, data) => {
        set((state) => {
          const users = state.users.map((u) =>
            u.id === id ? { ...u, ...data } : u,
          );

          // If groupId was removed (dropped), also remove from groups
          let groups = state.groups;
          if (data.groupId === undefined || data.isActive === false) {
            const droppedId = id;
            groups = state.groups.map((g) => ({
              ...g,
              studentIds: g.studentIds.filter((sid) => sid !== droppedId),
            }));
          }

          return { users, groups };
        });
      },

      setAttendance: (lessonId, studentId, status) => {
        // Convenience wrapper around saveLessonAttendance for a single student
        get().saveLessonAttendance(lessonId, [{ studentId, status }]);
      },

      saveLessonAttendance: (lessonId, updates) => {
        set((state) => {
          let newAttendance = [...state.attendance];

          // Update / insert attendance records
          updates.forEach(({ studentId, status }) => {
            const existingIndex = newAttendance.findIndex(
              (a) => a.lessonId === lessonId && a.studentId === studentId,
            );
            if (existingIndex >= 0) {
              newAttendance[existingIndex] = {
                ...newAttendance[existingIndex],
                status,
              };
            } else {
              newAttendance.push({
                id: `a-${Date.now()}-${Math.random()}`,
                lessonId,
                studentId,
                status,
              });
            }
          });

          // Recalculate attendance percentage and drop low-attendance students
          const updatedUsers = [...state.users];

          updates.forEach(({ studentId }) => {
            const studentIndex = updatedUsers.findIndex(
              (u) => u.id === studentId,
            );
            if (studentIndex === -1) return;

            const student = updatedUsers[studentIndex];

            // All lessons for this student's level + cohort
            const studentLessons = state.lessons
              .filter(
                (l) => l.level === student.level && l.cohort === student.cohort,
              )
              .sort(
                (a, b) =>
                  new Date(a.date).getTime() - new Date(b.date).getTime(),
              );

            const studentRecords = newAttendance.filter(
              (a) => a.studentId === studentId,
            );
            const now = new Date();
            const pastLessons = studentLessons.filter(
              (l) => new Date(l.date) <= now,
            );

            const presentCount = studentRecords.filter(
              (a) =>
                a.status === "present" &&
                pastLessons.some((pl) => pl.id === a.lessonId),
            ).length;

            const totalScorable = pastLessons.length;
            const percentage =
              totalScorable > 0
                ? Math.round((presentCount / totalScorable) * 100)
                : 100;

            updatedUsers[studentIndex] = {
              ...student,
              attendancePercentage: percentage,
            };

            // Auto-drop logic: if in the last 5 lessons the student has 0 presence,
            // mark them as inactive and remove from their group.
            if (pastLessons.length >= 5) {
              const last5 = pastLessons.slice(-5);
              const last5Attendance = last5.map((l) => {
                const rec = studentRecords.find((r) => r.lessonId === l.id);
                return rec?.status === "present";
              });

              const presentInLast5 = last5Attendance.filter((p) => p).length;
              if (presentInLast5 === 0) {
                updatedUsers[studentIndex] = {
                  ...updatedUsers[studentIndex],
                  isActive: false,
                  droppedReason: "low attendance",
                  groupId: undefined,
                };
              }
            }
          });

          const droppedStudentIds = updatedUsers
            .filter((u) => !u.isActive && u.droppedReason === "low attendance")
            .map((u) => u.id);

          const updatedGroups = state.groups.map((g) => ({
            ...g,
            studentIds: g.studentIds.filter(
              (sid) => !droppedStudentIds.includes(sid),
            ),
          }));

          return {
            attendance: newAttendance,
            users: updatedUsers,
            groups: updatedGroups,
          };
        });
      },

      addLesson: (lessonData) => {
        set((state) => ({
          lessons: [
            ...state.lessons,
            {
              ...lessonData,
              id: `l${Date.now()}`,
            },
          ],
        }));
      },

      deleteLesson: (id) => {
        set((state) => ({
          lessons: state.lessons.filter((l) => l.id !== id),
          attendance: state.attendance.filter((a) => a.lessonId !== id),
        }));
      },

      getGroupForStudent: (studentId) => {
        return get().groups.find((g) => g.studentIds.includes(studentId));
      },

      getLessonsForCohort: (level, cohort) => {
        return get()
          .lessons.filter((l) => l.level === level && l.cohort === cohort)
          .sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
          );
      },

      getAttendanceForStudent: (studentId) => {
        const user = get().users.find((u) => u.id === studentId);
        return user?.attendancePercentage || 0;
      },
    }),
    {
      name: "plh-store",
      version: 1,
    },
  ),
);
