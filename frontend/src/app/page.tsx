
import CTASection from "@/components/CTASection";
import FAQ from "@/components/FAQ";
import FeatureSection from "@/components/Features";
import Footer from "@/components/footer";

import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/NavBar";
import PricingPlans from "@/components/PricingPlans";
import Trustedby from "@/components/Partners";
import StatsCounter from "@/components/StasCounter";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
   <>
   <Navbar/>
   <HeroSection/>
   <Trustedby/>
   <FeatureSection/>
   <StatsCounter/>
   <Testimonials/>
   <FAQ/>
   <PricingPlans/>
   <CTASection/>
   <Footer/>
   </>
  );
}
