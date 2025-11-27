import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Users, BookOpen, Video, FileText, Award } from "lucide-react";
import { format } from "date-fns";

export default function StudentDashboard() {
  const { currentUser, getGroupForStudent, getLessonsForCohort } = useStore();

  if (!currentUser) return null;

  const group = getGroupForStudent(currentUser.id);
  const lessons = getLessonsForCohort(currentUser.level!, currentUser.cohort!);
  
  // Find next lesson
  const now = new Date();
  const nextLesson = lessons.find(l => new Date(l.date) > now);
  const pastLessons = lessons.filter(l => new Date(l.date) <= now).reverse();

  const attendance = currentUser.attendancePercentage || 0;
  let badgeColor = "bg-slate-500";
  let badgeName = "No Badge";
  
  if (attendance >= 90) { badgeColor = "bg-yellow-400 text-yellow-950"; badgeName = "Gold Scholar"; }
  else if (attendance >= 75) { badgeColor = "bg-slate-300 text-slate-900"; badgeName = "Silver Scholar"; }
  else if (attendance >= 50) { badgeColor = "bg-amber-700 text-amber-100"; badgeName = "Bronze Scholar"; }
  else { badgeColor = "bg-black text-white"; badgeName = "At Risk"; }

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Student Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {currentUser.fullName}</p>
        </div>
        <div className="flex items-center gap-2 bg-card border px-4 py-2 rounded-full shadow-sm">
          <span className="text-sm font-medium">{currentUser.level} Cohort {currentUser.cohort}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Attendance Card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl font-bold">{attendance}%</span>
              <Badge className={badgeColor}>{badgeName}</Badge>
            </div>
            <Progress value={attendance} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {attendance < 50 ? "Warning: Low attendance puts you at risk of being dropped." : "Keep up the great work!"}
            </p>
          </CardContent>
        </Card>

        {/* Group Card */}
        <Card>
          <CardHeader className="pb-2">
             <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Buddy Group</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-1">{group?.name || "Pending..."}</div>
            <div className="text-sm text-muted-foreground">
              {group ? (
                <ul className="list-disc list-inside">
                  {group.studentIds.length} Members
                </ul>
              ) : "You will be assigned to a group shortly."}
            </div>
          </CardContent>
        </Card>

        {/* Next Lesson Card */}
        <Card className="md:col-span-1 border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Next Lesson</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            {nextLesson ? (
              <div className="space-y-2">
                <div className="font-bold text-lg">{nextLesson.title}</div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {format(new Date(nextLesson.date), "PPP p")}
                </div>
                <Button size="sm" className="w-full mt-2" asChild>
                  <a href={nextLesson.mainLink} target="_blank" rel="noreferrer">
                    <Video className="mr-2 h-3 w-3" /> Join Class
                  </a>
                </Button>
              </div>
            ) : (
              <div className="text-muted-foreground">No upcoming lessons scheduled.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-serif font-bold">Learning Materials</h2>
        
        <div className="grid gap-4">
          {pastLessons.length > 0 ? (
            pastLessons.map(lesson => (
              <Card key={lesson.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row">
                  <div className="bg-muted p-6 flex flex-col items-center justify-center min-w-[150px] text-center border-b md:border-b-0 md:border-r">
                    <span className="text-2xl font-bold text-primary">{format(new Date(lesson.date), "d")}</span>
                    <span className="text-sm font-medium uppercase text-muted-foreground">{format(new Date(lesson.date), "MMM")}</span>
                  </div>
                  <div className="p-6 flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-foreground">{lesson.title}</h3>
                        <p className="text-muted-foreground mt-1">{lesson.description}</p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <a href={lesson.mainLink} target="_blank" rel="noreferrer">Link</a>
                      </Button>
                    </div>
                    
                    {lesson.resources.length > 0 && (
                      <div className="pt-4 flex flex-wrap gap-2">
                        {lesson.resources.map(res => (
                          <Button key={res.id} variant="secondary" size="xs" className="h-7 text-xs" asChild>
                            <a href={res.url} target="_blank" rel="noreferrer">
                              {res.type === 'pdf' ? <FileText className="mr-1 h-3 w-3" /> : <BookOpen className="mr-1 h-3 w-3" />}
                              {res.title}
                            </a>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-muted/10 rounded-xl border border-dashed">
              No past lessons yet. Your journey begins soon!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
