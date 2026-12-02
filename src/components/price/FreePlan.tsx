import { FiCheckCircle } from "react-icons/fi";
import { Button } from "../ui/button";

export const FreePlan = () => {
  return (
    <div className="border-2 border-ring rounded-2xl p-8 text-left bg-card">
      <h3 className="text-xl font-semibold text-foreground">Free</h3>
      <p className="mt-2 text-muted-foreground">Try FinzFlow with basic limits.</p>

      <div className="mt-6 text-4xl font-semibold text-foreground">$0</div>

      <ul className="mt-8 space-y-3 text-foreground">
        {[
          "1 conversion per day",
          "Basic table extraction",
          "Secure processing",
          "No credit card required",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3">
            <FiCheckCircle className="text-primary w-5 h-5" />
            {item}
          </li>
        ))}
      </ul>

      <Button variant="outline" className="mt-8 w-full cursor-pointer font-semibold shadow-md">
        Get started
      </Button>
    </div>
  );
};
