import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import Process from "@/components/landing/Process";
import Features from "@/components/landing/Features";
import Trust from "@/components/landing/Trust";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";

const Page = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-[#111413]">
      <Header />
      <main>
        <Hero />
        <Process />
        <Features />
        <Trust />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Page;
