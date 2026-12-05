import Navbar from "../components/Navbar";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

export default function FAQPage() {
  return (
    <div dir="rtl" className="min-h-screen w-full bg-background font-sans text-right">
      <Navbar />
      <main className="min-h-[55vh]">
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
