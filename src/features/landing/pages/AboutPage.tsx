import Navbar from "../components/Navbar";
import About from "../components/About";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <div dir="rtl" className="min-h-screen w-full bg-background font-sans text-right">
      <Navbar />
      <main className="min-h-[55vh]">
        <About />
      </main>
      <Footer />
    </div>
  );
}
