import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import PricingSection from "@/components/price/PricingSection";
import { legacyBillingEnabled } from "@/lib/legacy-billing";

const Page = () => {
  return (
    <div className="font-sans">
      <Header themed />
      <PricingSection checkoutEnabled={legacyBillingEnabled} />
      <Footer themed />
    </div>
  );
};

export default Page;
