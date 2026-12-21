import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import PricingSection from "@/components/price/PricingSection";
import { legacyBillingEnabled } from "@/lib/legacy-billing";

const Page = () => {
  return (
    <div className="font-sans bg-white text-[#111413]">
      <Header />
      <PricingSection checkoutEnabled={legacyBillingEnabled} />
      <Footer />
    </div>
  );
};

export default Page;
