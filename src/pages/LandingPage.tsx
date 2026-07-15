import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { CTA } from "@/components/landing/CTA";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="bg-background text-foreground antialiased">
      <Hero />
      <Features />
      <CTA />
      <Footer />
    </div>
  );
}
