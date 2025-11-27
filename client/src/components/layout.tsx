import { Link, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Menu, User as UserIcon, LogOut, LayoutDashboard, BookOpen, Users, Calendar, Mail } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentUser, logout } = useStore();

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <Link href="/">
            <a className="flex items-center gap-2 font-serif font-bold text-xl text-primary tracking-tight">
              <span className="bg-primary text-primary-foreground p-1 rounded-md">PL</span>
              Peer Learning Hub
            </a>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {currentUser?.role === "student" && (
              <>
                <Link href="/student/dashboard"><a className={location === "/student/dashboard" ? "text-foreground" : "hover:text-foreground"}>Dashboard</a></Link>
                <Link href="/student/lessons"><a className={location === "/student/lessons" ? "text-foreground" : "hover:text-foreground"}>Lessons</a></Link>
              </>
            )}
            {currentUser?.role === "admin" && (
              <>
                <Link href="/admin/dashboard"><a className={location === "/admin/dashboard" ? "text-foreground" : "hover:text-foreground"}>Overview</a></Link>
                <Link href="/admin/students"><a className={location === "/admin/students" ? "text-foreground" : "hover:text-foreground"}>Students</a></Link>
                <Link href="/admin/attendance"><a className={location === "/admin/attendance" ? "text-foreground" : "hover:text-foreground"}>Attendance</a></Link>
                <Link href="/admin/lessons"><a className={location === "/admin/lessons" ? "text-foreground" : "hover:text-foreground"}>Lessons</a></Link>
                <Link href="/admin/email"><a className={location === "/admin/email" ? "text-foreground" : "hover:text-foreground"}>Email</a></Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-4">
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {currentUser.fullName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{currentUser.fullName}</p>
                      <p className="text-xs text-muted-foreground">{currentUser.role} • {currentUser.level || "Admin"}</p>
                    </div>
                  </div>
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {children}
      </main>

      <footer className="border-t py-6 md:py-0 bg-muted/30">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4 md:px-8">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            © 2025 Peer Learning Hub. Built for German Learners.
          </p>
        </div>
      </footer>
    </div>
  );
}
