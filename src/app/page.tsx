import Hero from "./components/Hero";
import About from "./components/About";
import Winners from "./components/Winners";
import Sponsors from "./components/Sponsors";
import Recap from "./components/Recap";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <About />
        <Winners />
        <Sponsors />
        <Recap />
      </main>
      <Footer />
    </>
  );
}
