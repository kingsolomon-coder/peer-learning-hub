import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CheckCircle, BookOpen, Users, Award } from "lucide-react";
import heroImage from "@assets/generated_images/students_studying_in_a_library.png";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/20 overflow-hidden">
        <div className="container px-4 md:px-6 relative z-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-serif text-primary">
                  Master German with Peer Learning
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl font-light">
                  Join structured A1, A2, and B1 cohorts. Learn together in small buddy groups, track your progress, and achieve fluency.
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Link href="/register">
                  <Button size="lg" className="px-8">Join a Cohort</Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="px-8">Student Login</Button>
                </Link>
              </div>
            </div>
            <div className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500">
               <img 
                src={heroImage} 
                alt="Students learning together" 
                className="object-cover w-full h-full"
              /> 
            </div>
          </div>
        </div>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] rounded-full bg-accent/5 blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl -z-10" />
      </section>

      {/* Features Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                Methodology
              </div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-serif text-primary">
                Why Peer Learning Works
              </h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Structured collaboration leads to better retention and deeper understanding.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
            <div className="flex flex-col items-center space-y-4 text-center p-6 rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors border border-transparent hover:border-border">
              <div className="p-4 bg-primary/10 rounded-full text-primary">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Small Buddy Groups</h3>
              <p className="text-muted-foreground">
                Groups of 5 ensure everyone participates. You're never lost in the crowd.
              </p>
            </div>
            <div className="flex flex-col items-center space-y-4 text-center p-6 rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors border border-transparent hover:border-border">
              <div className="p-4 bg-accent/10 rounded-full text-accent-foreground">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Structured Curriculum</h3>
              <p className="text-muted-foreground">
                Weekly lessons and materials curated for A1, A2, and B1 levels.
              </p>
            </div>
            <div className="flex flex-col items-center space-y-4 text-center p-6 rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors border border-transparent hover:border-border">
              <div className="p-4 bg-green-100 rounded-full text-green-700">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Attendance Badges</h3>
              <p className="text-muted-foreground">
                Stay motivated with Gold, Silver, and Bronze badges based on your consistency.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
