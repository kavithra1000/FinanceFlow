import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import PricingSection from "@/components/price/PricingSection";
import { paddleCheckoutEnabled } from "@/lib/paddle-api";

export const dynamic = "force-dynamic";

const Page = async ({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) => {
  const params = await searchParams;
  return (
    <div className="font-sans bg-white text-[#111413]">
      <Header />
      <PricingSection
        checkoutEnabled={paddleCheckoutEnabled()}
        checkoutSuccess={params.checkout === "success"}
      />
      <Footer />
    </div>
  );
};

export default Page;
