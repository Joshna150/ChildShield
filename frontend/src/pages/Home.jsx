import Navbar from "../components/navbar/Navbar";
import Hero from "../components/hero/Hero";
import QuickActions from "../components/quickActions/QuickActions";
import Stats from "../components/stats/Stats";
import Features from "../components/features/Features";
import HowItWorks from "../components/howItWorks/HowItWorks";
import About from "../components/about/About";
import CTA from "../components/cta/CTA";
import Footer from "../components/footer/Footer";

function Home() {
    return (
        <div className="min-h-screen bg-white text-slate-900">
            <Navbar />
            <main>
                <Hero />
                <Stats />
                <QuickActions />
                <HowItWorks />
                <Features />
                <About />
                <CTA />
            </main>
            <Footer />
        </div>
    );
}

export default Home;