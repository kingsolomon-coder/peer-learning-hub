import { useState, useEffect } from "react";
import { useStore, Level, AttendanceStatus } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Save, AlertTriangle } from "lucide-react";

export default function AdminAttendance() {
  const { users, lessons, attendance, cohorts, saveLessonAttendance } = useStore();
  const { toast } = useToast();

  const [selectedCohort, setSelectedCohort] = useState(cohorts[0]);
  const [selectedLevel, setSelectedLevel] = useState<Level>("A1");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  
  // Local state for the form before saving
  const [localAttendance, setLocalAttendance] = useState<Record<string, boolean>>({});

  // Filter lessons based on selection
  const filteredLessons = lessons
    .filter(l => l.cohort === selectedCohort && l.level === selectedLevel)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filter students
  const filteredStudents = users.filter(u => 
    u.role === "student" && 
    u.isActive && 
    u.cohort === selectedCohort && 
    u.level === selectedLevel
  );

  // When lesson changes, load existing attendance
  useEffect(() => {
    if (selectedLessonId) {
      const newLocal: Record<string, boolean> = {};
      filteredStudents.forEach(student => {
        const record = attendance.find(a => a.lessonId === selectedLessonId && a.studentId === student.id);
        newLocal[student.id] = record?.status === "present";
      });
      setLocalAttendance(newLocal);
    }
  }, [selectedLessonId, attendance, filteredStudents]); // Added dependencies

  const handleToggle = (studentId: string, checked: boolean) => {
    setLocalAttendance(prev => ({ ...prev, [studentId]: checked }));
  };

  const handleSave = () => {
    if (!selectedLessonId) return;

    const updates = Object.entries(localAttendance).map(([studentId, isPresent]) => ({
      studentId,
      status: (isPresent ? "present" : "absent") as AttendanceStatus
    }));

    saveLessonAttendance(selectedLessonId, updates);
    
    toast({
      title: "Attendance Saved",
      description: "Records updated. Students with <10% attendance in last 5 lessons may be auto-dropped.",
    });
  };

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif font-bold text-primary">Attendance Register</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Class</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <div className="space-y-2 min-w-[200px]">
            <label className="text-sm font-medium">Cohort</label>
            <Select value={selectedCohort} onValueChange={setSelectedCohort}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {cohorts.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 min-w-[100px]">
             <label className="text-sm font-medium">Level</label>
             <Select value={selectedLevel} onValueChange={(v: any) => setSelectedLevel(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="A1">A1</SelectItem>
                <SelectItem value="A2">A2</SelectItem>
                <SelectItem value="B1">B1</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 flex-1 min-w-[300px]">
             <label className="text-sm font-medium">Lesson</label>
             <Select value={selectedLessonId} onValueChange={setSelectedLessonId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a lesson to mark..." />
              </SelectTrigger>
              <SelectContent>
                {filteredLessons.map(l => (
                  <SelectItem key={l.id} value={l.id}>
                    {format(new Date(l.date), "PPP")} - {l.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedLessonId ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Student List ({filteredStudents.length})</CardTitle>
            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Present</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Current Attendance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                   <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No active students found in this class.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map(student => {
                    const isRisk = (student.attendancePercentage || 0) < 50;
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <Checkbox 
                            checked={localAttendance[student.id] || false}
                            onCheckedChange={(checked) => handleToggle(student.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{student.fullName}</TableCell>
                        <TableCell>
                          <span className={isRisk ? "text-destructive font-bold" : ""}>
                            {student.attendancePercentage || 0}%
                          </span>
                        </TableCell>
                        <TableCell>
                          {isRisk && (
                            <div className="flex items-center text-destructive text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1" /> Risk of Drop
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
         <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed text-muted-foreground">
           Please select a lesson to start marking attendance.
         </div>
      )}
    </div>
  );
}
