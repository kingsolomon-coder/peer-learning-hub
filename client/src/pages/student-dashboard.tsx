import { useMemo } from "react";
import { useStore } from "@/lib/store";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Users, BookOpen, Award } from "lucide-react";
import { format } from "date-fns";

export default function StudentDashboard() {
  const { currentUser, getGroupForStudent, getLessonsForCohort, users } =
    useStore();

  if (!currentUser) return null;

  const group = getGroupForStudent(currentUser.id);
  const lessons = getLessonsForCohort(currentUser.level!, currentUser.cohort!);

  const now = new Date();

  const upcomingLessons = useMemo(
    () =>
      lessons
        .filter((l) => new Date(l.date) >= now)
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        ),
    [lessons, now],
  );

  const pastLessons = useMemo(
    () =>
      lessons
        .filter((l) => new Date(l.date) < now)
        .sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        ),
    [lessons, now],
  );

  const nextLesson = upcomingLessons[0];

  const attendancePercentage = currentUser.attendancePercentage ?? 0;

  const groupMembers = group
    ? users.filter(
        (u) => u.role === "student" && u.isActive && u.groupId === group.id,
      )
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {currentUser.fullName.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground">
            Track your German peer-learning journey, your buddy group, and
            upcoming lessons.
          </p>
        </div>
        <Badge variant="outline" className="mt-2 md:mt-0">
          Level {currentUser.level} • {currentUser.cohort}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Progress */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Attendance & progress</CardTitle>
            <CardDescription>
              Your overall attendance across all past lessons.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Attendance rate</p>
              <span className="text-sm font-medium">
                {attendancePercentage}%
              </span>
            </div>
            <Progress value={attendancePercentage} />
            <p className="text-xs text-muted-foreground">
              Regular attendance keeps you in your buddy group. If you miss too
              many sessions, you may be marked as{" "}
              <span className="font-semibold">at risk</span>.
            </p>
          </CardContent>
        </Card>

        {/* Buddy group */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Your buddy group
            </CardTitle>
            <CardDescription>
              Practice partners for weekly speaking and support.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {group ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{group.name}</p>
                  <Badge variant="outline" className="text-xs">
                    {group.level} • {group.cohort}
                  </Badge>
                </div>
                {groupMembers.length > 0 ? (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Members in your group:
                    </p>
                    <ul className="text-sm space-y-0.5">
                      {groupMembers.map((m) => (
                        <li key={m.id}>
                          {m.fullName}
                          {m.id === currentUser.id && " (you)"}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    You are currently assigned to{" "}
                    <span className="font-medium">{group.name}</span>. More
                    members will be added as other students register.
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                You are not in a group yet. As more students register for your
                level and cohort, you will be automatically placed into a buddy
                group.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Next lesson + upcoming */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Next lesson
            </CardTitle>
            <CardDescription>
              Your very next scheduled peer-learning session.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {nextLesson ? (
              <>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{nextLesson.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(nextLesson.date), "EEE, dd.MM.yyyy HH:mm")}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Topic: {nextLesson.description || "TBA"}
                </p>
                {nextLesson.mainLink && (
                  <Button asChild size="sm" className="mt-1 gap-2">
                    <a
                      href={nextLesson.mainLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <BookOpen className="h-4 w-4" />
                      Open main lesson link
                    </a>
                  </Button>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No upcoming lessons are scheduled yet. Your next session will
                appear here as soon as your admin creates one for your level and
                cohort.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Past lessons overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              Past lessons
            </CardTitle>
            <CardDescription>
              A quick overview of recent sessions you&apos;ve had.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pastLessons.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground border border-dashed rounded-xl bg-muted/10">
                No past lessons yet. Your journey is just starting!
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {pastLessons.slice(0, 6).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-start justify-between gap-2 rounded-lg border bg-card p-2.5"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(lesson.date), "dd.MM.yyyy HH:mm")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
