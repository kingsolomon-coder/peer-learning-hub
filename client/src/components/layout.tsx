import { Link, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Menu, User as UserIcon, LogOut, LayoutDashboard, BookOpen, Users, Calendar, Mail } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentUser, logout } = useStore();
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => {
    const baseClass = mobile 
      ? "flex flex-col space-y-4 text-lg font-medium" 
      : "flex items-center gap-6 text-sm font-medium text-muted-foreground";
      
    const linkClass = (path: string) => 
      location === path 
        ? "text-foreground font-semibold" 
        : "text-muted-foreground hover:text-foreground transition-colors";

    const handleClick = () => {
      if (mobile) setSheetOpen(false);
    };

    return (
      <nav className={baseClass}>
        {currentUser?.role === "student" && (
          <>
            <Link href="/student/dashboard" onClick={handleClick}><a className={linkClass("/student/dashboard")}>Dashboard</a></Link>
            <Link href="/student/lessons" onClick={handleClick}><a className={linkClass("/student/lessons")}>Lessons</a></Link>
          </>
        )}
        {currentUser?.role === "admin" && (
          <>
            <Link href="/admin/dashboard" onClick={handleClick}><a className={linkClass("/admin/dashboard")}>Overview</a></Link>
            <Link href="/admin/students" onClick={handleClick}><a className={linkClass("/admin/students")}>Students</a></Link>
            <Link href="/admin/attendance" onClick={handleClick}><a className={linkClass("/admin/attendance")}>Attendance</a></Link>
            <Link href="/admin/lessons" onClick={handleClick}><a className={linkClass("/admin/lessons")}>Lessons</a></Link>
            <Link href="/admin/email" onClick={handleClick}><a className={linkClass("/admin/email")}>Email</a></Link>
          </>
        )}
      </nav>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          
          {/* Mobile Menu Trigger */}
          {currentUser && (
            <div className="md:hidden mr-2">
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <div className="flex flex-col space-y-6 mt-6">
                    <Link href="/" onClick={() => setSheetOpen(false)}>
                      <a className="font-serif font-bold text-2xl text-primary tracking-tight">
                        Peer Learning Hub
                      </a>
                    </Link>
                    <NavLinks mobile />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          )}

          <Link href="/">
            <a className="flex items-center gap-2 font-serif font-bold text-xl text-primary tracking-tight mr-auto md:mr-0">
              <span className="bg-primary text-primary-foreground p-1 rounded-md">PL</span>
              <span className="hidden md:inline">Peer Learning Hub</span>
            </a>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:block">
            <NavLinks />
          </div>

          <div className="flex items-center gap-4 ml-auto md:ml-0">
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
