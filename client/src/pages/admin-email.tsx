import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Mail, Send } from "lucide-react";

export default function AdminEmail() {
  const { users, groups, cohorts } = useStore();
  const { toast } = useToast();
  
  const [recipientType, setRecipientType] = useState<"all" | "cohort" | "group" | "individual">("all");
  const [selectedCohort, setSelectedCohort] = useState<string>(cohorts[0]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const getRecipientsCount = () => {
    const activeStudents = users.filter(u => u.role === "student" && u.isActive);
    
    switch (recipientType) {
      case "all":
        return activeStudents.length;
      case "cohort":
        return activeStudents.filter(u => u.cohort === selectedCohort).length;
      case "group":
         const group = groups.find(g => g.id === selectedGroup);
         return group ? group.studentIds.length : 0;
      default:
        return 0;
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ 
      title: "Email Sent", 
      description: `Message sent to ${getRecipientsCount()} recipients.` 
    });
    setSubject("");
    setMessage("");
  };

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <h1 className="text-3xl font-serif font-bold text-primary">Email Communication</h1>
      
      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSend} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Recipients</label>
                <div className="flex gap-4 mb-2">
                  <Select value={recipientType} onValueChange={(v: any) => setRecipientType(v)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Active Students</SelectItem>
                      <SelectItem value="cohort">Specific Cohort</SelectItem>
                      <SelectItem value="group">Specific Group</SelectItem>
                    </SelectContent>
                  </Select>

                  {recipientType === "cohort" && (
                    <Select value={selectedCohort} onValueChange={setSelectedCohort}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {cohorts.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}

                  {recipientType === "group" && (
                    <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Select Group" />
                      </SelectTrigger>
                      <SelectContent>
                        {groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Targeting approximately {getRecipientsCount()} students.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input 
                  value={subject} 
                  onChange={(e) => setSubject(e.target.value)} 
                  placeholder="Important Update..."
                  required 
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  placeholder="Write your message here..." 
                  className="min-h-[200px]"
                  required
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" /> Send Email
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Email History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex flex-col space-y-1 border-b pb-3 last:border-0 last:pb-0">
                    <span className="font-medium text-sm">Welcome to WS 2025/26</span>
                    <span className="text-xs text-muted-foreground">Sent to All Students • 2 days ago</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/30 border-dashed">
            <CardContent className="pt-6 text-center text-sm text-muted-foreground">
              <Mail className="mx-auto h-8 w-8 mb-2 opacity-50" />
              <p>Emails are sent via SMTP configuration.</p>
              <p className="mt-1">Students without email addresses will be skipped automatically.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
