import Header from "@/components/doc/Header";
import FileUpload from "@/components/doc/FileUpload";
import ResultModal from "@/components/doc/ResultModal";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function Page() {
  await auth.protect();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-[#f5f8f6] dark:bg-background">
        <FileUpload />
        <ResultModal />
      </main>
      <footer className="border-t border-border bg-card">
        <nav
          aria-label="Workspace help"
          className="mx-auto flex max-w-[1120px] flex-wrap gap-x-6 gap-y-3 px-5 py-5 text-sm text-muted-foreground sm:px-8 xl:px-0"
        >
          <Link href="/contact" className="hover:text-foreground hover:underline">
            Contact &amp; support
          </Link>
          <Link href="/privacy" className="hover:text-foreground hover:underline">
            Privacy policy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
