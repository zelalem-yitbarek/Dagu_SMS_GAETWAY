import Navbar from "@/components/NavBar";
import Footer from "@/components/footer";

export const metadata = {
  title: "Blog | Dagu",
  description: "News, guides and updates from the Dagu SMS Gateway team.",
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-gray-50 transition-colors duration-300 dark:bg-gray-950">
        {children}
      </main>
      <Footer />
    </>
  );
}
