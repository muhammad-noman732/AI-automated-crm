import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export const CTA = () => {
  return (
    <section className="bg-background @container py-24">
      <div className="mx-auto max-w-2xl px-6">
        <div className="text-center">
          <h2 className="text-balance font-serif text-4xl font-medium">
            Ready to put your sales on autopilot?
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-md text-balance">
            Join teams already using EngageFlow Sync to score leads, book meetings, and send follow-ups — all automatically.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button className="pr-1.5" asChild>
              <Link to="/auth">
                <span>Start for Free</span>
                <ChevronRight className="opacity-50" />
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <a href="https://github.com/muhammad-noman732/AI-automated-crm" target="_blank" rel="noreferrer">
                View on GitHub
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
