import { useState } from "react";
import { useStore, Lesson } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Plus, Trash2, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminLessons() {
  const { lessons, addLesson, deleteLesson, cohorts } = useStore();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // New Lesson State
  const [newLesson, setNewLesson] = useState<Partial<Lesson>>({
    level: "A1",
    cohort: cohorts[0],
    title: "",
    description: "",
    mainLink: "",
    date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLesson.title || !newLesson.date) return;

    addLesson({
      level: newLesson.level as any,
      cohort: newLesson.cohort!,
      title: newLesson.title!,
      description: newLesson.description || "",
      mainLink: newLesson.mainLink || "",
      date: new Date(newLesson.date!).toISOString(),
      resources: []
    });
    
    setIsAddOpen(false);
    toast({ title: "Lesson Created", description: `${newLesson.title} has been added.` });
    setNewLesson({ ...newLesson, title: "", description: "" });
  };

  return (
    <div className="container py-8 px-4 md:px-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif font-bold text-primary">Lesson Management</h1>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Lesson</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Lesson</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Level</label>
                  <Select 
                    value={newLesson.level} 
                    onValueChange={(v) => setNewLesson({...newLesson, level: v as any})}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A1">A1</SelectItem>
                      <SelectItem value="A2">A2</SelectItem>
                      <SelectItem value="B1">B1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Cohort</label>
                  <Select 
                    value={newLesson.cohort} 
                    onValueChange={(v) => setNewLesson({...newLesson, cohort: v})}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {cohorts.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input 
                  value={newLesson.title} 
                  onChange={(e) => setNewLesson({...newLesson, title: e.target.value})} 
                  placeholder="e.g. Trennbare Verben"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input 
                  type="date"
                  value={newLesson.date} 
                  onChange={(e) => setNewLesson({...newLesson, date: e.target.value})} 
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Zoom/Main Link</label>
                <Input 
                  value={newLesson.mainLink} 
                  onChange={(e) => setNewLesson({...newLesson, mainLink: e.target.value})} 
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea 
                  value={newLesson.description} 
                  onChange={(e) => setNewLesson({...newLesson, description: e.target.value})} 
                  placeholder="Lesson details..."
                />
              </div>

              <Button type="submit" className="w-full">Create Lesson</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {lessons.length === 0 && <div className="text-center text-muted-foreground py-10">No lessons found.</div>}
        
        {lessons.map(lesson => (
          <Card key={lesson.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                 <CardTitle className="text-lg">{lesson.title}</CardTitle>
                 <p className="text-sm text-muted-foreground">{format(new Date(lesson.date), "PPP")} • {lesson.level} • {lesson.cohort}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => deleteLesson(lesson.id)} className="text-destructive hover:text-destructive/80 hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">{lesson.description}</p>
              {lesson.mainLink && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <LinkIcon className="h-3 w-3" />
                  <a href={lesson.mainLink} target="_blank" rel="noreferrer" className="underline truncate max-w-md">
                    {lesson.mainLink}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
