import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { Supabase, Vercel, Groq, Resend, GoogleCalendar, Brain } from "./BrandIcons";
import { Header } from "./Header";

export const Hero = () => {
  return (
    <>
      <Header />
      <main className="overflow-hidden">
        <section className="bg-background">
          <div className="relative py-32 md:pt-48 pb-20">
            {/* Subtle radial gradient */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,hsl(var(--primary)/0.08),transparent)]" />

            <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
              <div className="mx-auto max-w-2xl text-center">
                <span className="inline-block rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
                  AI-Powered Sales Automation
                </span>
                <h1 className="text-balance font-serif text-4xl font-medium sm:text-5xl lg:text-6xl leading-tight">
                  Your sales team,{" "}
                  <span className="text-primary">running on autopilot.</span>
                </h1>
                <p className="text-muted-foreground mt-6 text-balance text-lg leading-relaxed">
                  EngageFlow Sync scores inbound leads with AI, checks your calendar for availability, books Google Meets, and sends professional follow-up emails — all without lifting a finger.
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button size="lg" className="pr-2" asChild>
                    <Link to="/auth">
                      <span>Start for Free</span>
                      <ChevronRight className="opacity-50" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <a href="#features">See How It Works</a>
                  </Button>
                </div>
              </div>

              {/* Integration pills grid */}
              <div className="mx-auto mt-20 max-w-lg">
                <p className="text-center text-xs text-muted-foreground mb-6 font-medium uppercase tracking-widest">
                  Powered by
                </p>
                <div className="grid scale-95 grid-cols-3 gap-10">
                  <div className="ml-auto blur-[1.5px]">
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <Supabase className="size-4 shrink-0" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Supabase</span>
                    </Card>
                  </div>
                  <div className="ml-auto">
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <Groq className="size-4 shrink-0 text-foreground" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Groq AI</span>
                    </Card>
                  </div>
                  <div className="ml-auto blur-[1.5px]">
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <Vercel className="size-4 shrink-0 text-foreground" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Vercel</span>
                    </Card>
                  </div>
                  <div className="mr-auto">
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <GoogleCalendar className="size-4 shrink-0 text-foreground" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Google Meet</span>
                    </Card>
                  </div>
                  <div className="blur-[1.5px]">
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <Resend className="size-3 sm:size-4 shrink-0 text-foreground" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Resend</span>
                    </Card>
                  </div>
                  <div>
                    <Card className="shadow-foreground/10 flex h-8 w-fit flex-row items-center gap-2 rounded-xl px-3 sm:h-10 sm:px-4">
                      <Brain className="size-3 sm:size-4 shrink-0 text-foreground" />
                      <span className="text-nowrap font-medium max-sm:text-xs">Edge Functions</span>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};
