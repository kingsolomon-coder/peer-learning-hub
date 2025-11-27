import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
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
    // Redirect to their appropriate dashboard if role mismatch
    if (currentUser.role === "admin") setLocation("/admin/dashboard");
    else setLocation("/student/dashboard");
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={AuthPage} />
        <Route path="/register" component={AuthPage} />
        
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

        <Route component={NotFound} />
      </Switch>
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
