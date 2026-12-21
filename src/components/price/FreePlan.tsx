import Link from "next/link";
import { FiCheckCircle } from "react-icons/fi";
import { Button } from "../ui/button";

export const FreePlan = () => {
  return (
    <div className="border-2 border-[#e5eae7] rounded-2xl p-8 text-left bg-white shadow-sm">
      <h3 className="text-xl font-semibold text-[#111413]">Free</h3>
      <p className="mt-2 text-slate-600">Try FinzFlow with basic limits.</p>

      <div className="mt-6 text-4xl font-semibold text-[#111413]">$0</div>

      <ul className="mt-8 space-y-3 text-slate-700">
        {[
          "5 free PDF conversions",
          "Up to 20 pages per PDF",
          "Excel, CSV & JSON exports",
          "No credit card required",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3">
            <FiCheckCircle className="text-[#10b981] w-5 h-5 shrink-0" />
            {item}
          </li>
        ))}
      </ul>

      <Button
        asChild
        variant="outline"
        className="mt-8 w-full cursor-pointer font-semibold border-[#d4ddd8] hover:border-[#10b981] hover:bg-emerald-50/60 hover:text-[#047857]"
      >
        <Link href="/doc">Get started</Link>
      </Button>
    </div>
  );
};
