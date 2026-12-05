import Navbar from "../components/Navbar";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

export default function FAQPage() {
  return (
    <main dir="rtl" className="min-h-screen w-full overflow-x-hidden bg-background font-sans text-right">
      <Navbar />
      <div className="min-h-[55vh]">
        <FAQ />
      </div>
      <Footer />
    </main>
  );
}
