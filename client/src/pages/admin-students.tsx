import { useState } from "react";
import { useStore, User, BuddyGroup, Level } from "@/lib/store";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Search, UserX, Shield, ShieldOff, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminStudents() {
  const { users, updateUser, groups, cohorts } = useStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentCohort, setCurrentCohort] = useState(cohorts[0]);
  const [currentLevel, setCurrentLevel] = useState<Level>("A1");

  // Filter Logic
  const activeStudentsInScope = users.filter(u => 
    u.role === "student" && 
    u.cohort === currentCohort &&
    u.level === currentLevel &&
    (u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Group Logic
  const groupsInScope = groups.filter(g => g.cohort === currentCohort && g.level === currentLevel);
  
  // Helper to get students for a specific group
  const getStudentsForGroup = (groupId: string) => {
    return activeStudentsInScope.filter(u => u.groupId === groupId);
  };

  // Helper to get unassigned students
  const unassignedStudents = activeStudentsInScope.filter(u => !u.groupId);

  const handlePromote = (id: string) => {
    updateUser(id, { role: "admin" });
    toast({ title: "User Promoted", description: "User is now an admin." });
  };

  const handleDrop = (id: string) => {
    updateUser(id, { isActive: false, droppedReason: "Admin manual drop", groupId: undefined });
    toast({ title: "Student Dropped", description: "Student has been deactivated." });
  };

  const handleActivate = (id: string) => {
    updateUser(id, { isActive: true, droppedReason: undefined });
    toast({ title: "Student Reactivated", description: "Student is now active." });
  };

  const StudentRow = ({ user }: { user: User }) => (
    <TableRow key={user.id}>
      <TableCell className="font-medium">
        <div>{user.fullName}</div>
        <div className="text-xs text-muted-foreground">{user.email || "No email"}</div>
      </TableCell>
      <TableCell>
        {user.isActive ? (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
        ) : (
          <Badge variant="destructive">Dropped</Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            (user.attendancePercentage || 0) > 80 ? "bg-green-500" :
            (user.attendancePercentage || 0) > 50 ? "bg-yellow-500" : "bg-red-500"
          }`} />
          <span className="font-bold">{user.attendancePercentage || 0}%</span>
        </div>
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user.email || "")}>
              Copy Email
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handlePromote(user.id)}>
              <Shield className="mr-2 h-4 w-4" /> Promote to Admin
            </DropdownMenuItem>
            {user.isActive ? (
               <DropdownMenuItem onClick={() => handleDrop(user.id)} className="text-destructive focus:text-destructive">
                <UserX className="mr-2 h-4 w-4" /> Drop Student
              </DropdownMenuItem>
            ) : (
               <DropdownMenuItem onClick={() => handleActivate(user.id)}>
                <ShieldOff className="mr-2 h-4 w-4" /> Reactivate
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif font-bold text-primary">Students Management</h1>
        <Button>Export CSV</Button>
      </div>

      <Tabs defaultValue={currentCohort} onValueChange={setCurrentCohort} className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <TabsList>
            {cohorts.map(cohort => (
              <TabsTrigger key={cohort} value={cohort}>{cohort}</TabsTrigger>
            ))}
          </TabsList>
          
          <div className="relative w-full md:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search students..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {cohorts.map(cohort => (
          <TabsContent key={cohort} value={cohort} className="space-y-6">
            
            {/* Level Selection */}
            <div className="flex space-x-2 pb-4 border-b">
              {(["A1", "A2", "B1"] as Level[]).map(level => (
                <Button
                  key={level}
                  variant={currentLevel === level ? "default" : "outline"}
                  onClick={() => setCurrentLevel(level)}
                  className="w-20"
                >
                  {level}
                </Button>
              ))}
            </div>

            {/* Buddy Groups Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Buddy Groups ({currentLevel})
              </h2>
              
              {groupsInScope.length === 0 ? (
                <div className="text-muted-foreground italic p-4 border rounded-md bg-muted/10">
                  No buddy groups formed for {currentLevel} yet.
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-2">
                  {groupsInScope.map(group => {
                    const members = getStudentsForGroup(group.id);
                    return (
                      <Card key={group.id} className="overflow-hidden">
                        <CardHeader className="bg-muted/30 py-3 border-b flex flex-row items-center justify-between">
                          <CardTitle className="text-lg">{group.name}</CardTitle>
                          <Badge variant="secondary">{members.length} / 5 Members</Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                          <Table>
                            <TableHeader>
                              <TableRow className="hover:bg-transparent">
                                <TableHead className="h-8">Student</TableHead>
                                <TableHead className="h-8">Status</TableHead>
                                <TableHead className="h-8">Attendance</TableHead>
                                <TableHead className="h-8"></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {members.length > 0 ? (
                                members.map(user => <StudentRow key={user.id} user={user} />)
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                                    Group is empty.
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Unassigned Students Section */}
            {unassignedStudents.length > 0 && (
              <div className="space-y-4 pt-6">
                <h2 className="text-xl font-bold text-muted-foreground">Unassigned Students</h2>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {unassignedStudents.map(user => <StudentRow key={user.id} user={user} />)}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
            
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
