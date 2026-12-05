import Navbar from "../components/Navbar";
import About from "../components/About";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <main dir="rtl" className="min-h-screen w-full overflow-x-hidden bg-background font-sans text-right">
      <Navbar />
      <div className="min-h-[55vh]">
        <About />
      </div>
      <Footer />
    </main>
  );
}
