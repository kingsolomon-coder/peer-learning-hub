import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, CheckCircle, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const { users, groups, lessons, attendance } = useStore();

  const activeStudents = users.filter(u => u.role === "student" && u.isActive);
  const atRiskStudents = activeStudents.filter(u => (u.attendancePercentage || 0) < 50);
  const totalGroups = groups.length;
  const upcomingLessons = lessons.filter(l => new Date(l.date) > new Date()).length;

  // Calculate average attendance
  const totalAttendance = activeStudents.reduce((acc, s) => acc + (s.attendancePercentage || 0), 0);
  const avgAttendance = activeStudents.length ? Math.round(totalAttendance / activeStudents.length) : 0;

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <h1 className="text-3xl font-serif font-bold text-primary">Admin Overview</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeStudents.length}</div>
            <p className="text-xs text-muted-foreground">
              Across all cohorts
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAttendance}%</div>
            <p className="text-xs text-muted-foreground">
              +2% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At Risk</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{atRiskStudents.length}</div>
            <p className="text-xs text-muted-foreground">
              Students below 50% attendance
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGroups}</div>
            <p className="text-xs text-muted-foreground">
              Buddy groups formed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">New Student Registration</p>
                  <p className="text-sm text-muted-foreground">
                    Max Mustermann joined A1 Cohort WS 2025/26
                  </p>
                </div>
                <div className="ml-auto font-medium">Just now</div>
              </div>
              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">Lesson Completed</p>
                  <p className="text-sm text-muted-foreground">
                    "Trennbare Verben" (A1) marked as complete
                  </p>
                </div>
                <div className="ml-auto font-medium">2h ago</div>
              </div>
               <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">Student Dropped</p>
                  <p className="text-sm text-muted-foreground text-destructive">
                    Inactive Student auto-dropped due to low attendance
                  </p>
                </div>
                <div className="ml-auto font-medium">5h ago</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Upcoming Lessons</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {lessons.slice(0, 3).map(lesson => (
                 <div key={lesson.id} className="flex items-center border-b pb-4 last:border-0 last:pb-0">
                    <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {new Date(lesson.date).getDate()}
                    </div>
                    <div className="ml-4 space-y-1">
                      <p className="text-sm font-medium leading-none">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">{lesson.level} • {lesson.cohort}</p>
                    </div>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
