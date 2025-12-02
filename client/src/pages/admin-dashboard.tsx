import { useMemo } from "react";
import { Link } from "wouter";
import { useStore, User } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Activity as ActivityIcon,
  ArrowRight,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface ActivityItem {
  id: string;
  title: string;
  meta: string;
  time: Date;
}

export default function AdminDashboard() {
  const { users, groups, lessons, attendance } = useStore();

  const activeStudents = users.filter(
    (u) => u.role === "student" && u.isActive,
  );

  const atRiskStudents = activeStudents.filter(
    (u) => (u.attendancePercentage || 0) < 50,
  );

  const totalGroups = groups.length;

  const upcomingLessons = useMemo(
    () =>
      lessons
        .filter((l) => new Date(l.date) > new Date())
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        ),
    [lessons],
  );

  const upcomingCount = upcomingLessons.length;

  // Average attendance (real, from active students)
  const totalAttendance = activeStudents.reduce(
    (acc, s) => acc + (s.attendancePercentage || 0),
    0,
  );
  const avgAttendance = activeStudents.length
    ? Math.round(totalAttendance / activeStudents.length)
    : 0;

  // Build "recent activity" from lessons + attendance
  const activities: ActivityItem[] = useMemo(() => {
    const items: ActivityItem[] = [];

    for (const lesson of lessons) {
      const lessonDate = new Date(lesson.date);
      const records = attendance.filter((a) => a.lessonId === lesson.id);
      const present = records.filter((r) => r.status === "present").length;
      const absent = records.filter((r) => r.status === "absent").length;

      items.push({
        id: `lesson-${lesson.id}`,
        title: `Lesson: "${lesson.title}" (${lesson.level} • ${lesson.cohort})`,
        meta:
          records.length === 0
            ? "No attendance marked yet"
            : `${present} present • ${absent} absent • ${records.length} records`,
        time: lessonDate,
      });
    }

    // Sort newest first and keep last 6
    return items
      .sort((a, b) => b.time.getTime() - a.time.getTime())
      .slice(0, 6);
  }, [lessons, attendance]);

  const getGroupNameForStudent = (student: User) => {
    if (!student.groupId) return "No group";
    const g = groups.find((gr) => gr.id === student.groupId);
    return g ? g.name : "No group";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of all students, groups, lessons, and attendance.
          </p>
        </div>

        <Link href="/admin/students">
          <Button variant="outline" className="gap-2">
            View all students
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Top stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Students
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeStudents.length}</div>
            <p className="text-xs text-muted-foreground">
              Students currently active in the system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Buddy Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGroups}</div>
            <p className="text-xs text-muted-foreground">
              Groups of up to 5 students each
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Attendance
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAttendance}%</div>
            <p className="text-xs text-muted-foreground">
              Across all active students
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Lessons
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCount}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled in the future
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Students at risk */}
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Students at risk
              </CardTitle>
              <Badge variant="outline">{atRiskStudents.length} at risk</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {atRiskStudents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No students are currently flagged as at risk. Great job!
              </p>
            ) : (
              <div className="space-y-3">
                {atRiskStudents.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-lg border bg-card p-3 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{s.fullName}</div>
                      <Badge
                        variant={
                          (s.attendancePercentage || 0) < 30
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {s.attendancePercentage ?? 0}% attendance
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      <p>
                        Level:{" "}
                        <span className="font-medium">
                          {s.level} • {s.cohort}
                        </span>
                      </p>
                      <p>
                        Group:{" "}
                        <span className="font-medium">
                          {getGroupNameForStudent(s)}
                        </span>
                      </p>
                      {s.email && <p>Email: {s.email}</p>}
                      {s.droppedReason && <p>Note: {s.droppedReason}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <Link href="/admin/students">
                <Button variant="outline" size="sm" className="gap-1">
                  Manage students
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ActivityIcon className="h-5 w-5" />
              Recent activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No lessons or attendance records yet. Once you start scheduling
                lessons and marking attendance, activity will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-col gap-1 rounded-lg border bg-card p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{a.title}</p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(a.time, {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{a.meta}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming lessons list */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming lessons</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingLessons.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No upcoming lessons yet. Create lessons in the{" "}
              <Link href="/admin/lessons">
                <Button variant="link" className="px-1 py-0 h-auto">
                  Lessons
                </Button>
              </Link>{" "}
              section.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex flex-col gap-1 rounded-lg border bg-card p-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{lesson.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {lesson.level} • {lesson.cohort}
                    </p>
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-1">
                    <p className="text-xs font-medium">
                      {format(new Date(lesson.date), "EEE, dd.MM.yyyy HH:mm")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {lesson.mainLink
                        ? "Has online meeting link"
                        : "No meeting link set"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
