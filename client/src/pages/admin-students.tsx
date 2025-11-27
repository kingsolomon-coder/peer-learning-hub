import { useState } from "react";
import { useStore, User } from "@/lib/store";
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
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Search, Filter, UserX, Shield, ShieldOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminStudents() {
  const { users, updateUser, groups, cohorts } = useStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentCohort, setCurrentCohort] = useState(cohorts[0]);

  const filteredUsers = users.filter(u => 
    u.role === "student" && 
    u.cohort === currentCohort &&
    (u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif font-bold text-primary">Students Management</h1>
        <Button>Export CSV</Button>
      </div>

      <Tabs defaultValue={currentCohort} onValueChange={setCurrentCohort} className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            {cohorts.map(cohort => (
              <TabsTrigger key={cohort} value={cohort}>{cohort}</TabsTrigger>
            ))}
          </TabsList>
          
          <div className="flex items-center gap-4">
            <div className="relative w-[250px]">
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
        </div>

        {cohorts.map(cohort => (
          <TabsContent key={cohort} value={cohort}>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Group</TableHead>
                    <TableHead>Attendance</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground h-24">
                        No students found in this cohort.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => {
                      const group = groups.find(g => g.id === user.groupId);
                      return (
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
                          <TableCell>{user.level}</TableCell>
                          <TableCell>
                            {group ? (
                              <Badge variant="secondary">{group.name}</Badge>
                            ) : (
                              <span className="text-muted-foreground text-sm">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                (user.attendancePercentage || 0) > 80 ? "bg-green-500" :
                                (user.attendancePercentage || 0) > 50 ? "bg-yellow-500" : "bg-red-500"
                              }`} />
                              {user.attendancePercentage || 0}%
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
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
