import Header from "@/components/doc/Header";
import FileUpload from "@/components/doc/FileUpload";
import ResultModal from "@/components/doc/ResultModal";
import Footer from "@/components/shared/Footer";
import { auth } from "@clerk/nextjs/server";

export default async function Page() {
  await auth.protect();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-[#f5f8f6] pt-20 dark:bg-background sm:pt-24">
        <FileUpload />
        <ResultModal />
      </main>
      <Footer themed />
    </div>
  );
}
