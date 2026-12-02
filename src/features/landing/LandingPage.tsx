
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import VirtualGarden from "./components/VirtualGarden";
import About from "./components/About";
import Footer from "./components/Footer";

export default function LandingPage() {
  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        w-full
        overflow-x-hidden
        bg-[var(--background)]
        font-sans
        text-right
      "
    >

      <Navbar />

      <Hero />

      <Features />

      <HowItWorks />

      <VirtualGarden />

      <About />

      <Footer />
    </main>
  );
}
