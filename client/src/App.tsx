import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "@/components/page-transition";

import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import StudentDashboard from "@/pages/student-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminStudents from "@/pages/admin-students";
import AdminLessons from "@/pages/admin-lessons";
import AdminAttendance from "@/pages/admin-attendance";
import AdminEmail from "@/pages/admin-email";
import NotFound from "@/pages/not-found";

// Guard Component
function ProtectedRoute({ 
  component: Component, 
  role 
}: { 
  component: React.ComponentType<any>, 
  role?: "student" | "admin" 
}) {
  const { currentUser } = useStore();
  const [location, setLocation] = useLocation();

  if (!currentUser) {
    setLocation("/login");
    return null;
  }

  if (role && currentUser.role !== role) {
    if (currentUser.role === "admin") setLocation("/admin/dashboard");
    else setLocation("/student/dashboard");
    return null;
  }

  return (
    <PageTransition>
      <Component />
    </PageTransition>
  );
}

function Router() {
  const [location] = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Switch location={location} key={location}>
          <Route path="/">
            <PageTransition><LandingPage /></PageTransition>
          </Route>
          <Route path="/login">
            <PageTransition><AuthPage /></PageTransition>
          </Route>
          <Route path="/register">
            <PageTransition><AuthPage /></PageTransition>
          </Route>
          
          {/* Student Routes */}
          <Route path="/student/dashboard">
            <ProtectedRoute component={StudentDashboard} role="student" />
          </Route>
          <Route path="/student/lessons">
            <ProtectedRoute component={StudentDashboard} role="student" />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/dashboard">
            <ProtectedRoute component={AdminDashboard} role="admin" />
          </Route>
          <Route path="/admin/students">
            <ProtectedRoute component={AdminStudents} role="admin" />
          </Route>
          <Route path="/admin/lessons">
            <ProtectedRoute component={AdminLessons} role="admin" />
          </Route>
          <Route path="/admin/attendance">
            <ProtectedRoute component={AdminAttendance} role="admin" />
          </Route>
          <Route path="/admin/email">
            <ProtectedRoute component={AdminEmail} role="admin" />
          </Route>

          <Route>
             <PageTransition><NotFound /></PageTransition>
          </Route>
        </Switch>
      </AnimatePresence>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Router />
    </QueryClientProvider>
  );
}

export default App;
