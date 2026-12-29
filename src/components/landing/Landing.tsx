import "./landing.css";
import "../advent/advent-promo.css";
import { landingFontVariables } from "./fonts";
import { LandingNav } from "./LandingNav";
import { Hero } from "./Hero";
import { StatsBand } from "./StatsBand";
import { Audience } from "./Audience";
import { Inside } from "./Inside";
import { NmtSection } from "./NmtSection";
import { Board } from "./Board";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { LandingFooter } from "./LandingFooter";
import { AdventLandingBar } from "../advent/AdventPromo";

/** Public marketing landing page. Server component; all styles scoped under `.landing`. */
export function Landing() {
  return (
    <div className={`landing ${landingFontVariables}`}>
      <AdventLandingBar />
      <LandingNav />
      <Hero />
      <StatsBand />
      <Audience />
      <Inside />
      <NmtSection />
      <Board />
      <Faq />
      <FinalCta />
      <LandingFooter />
    </div>
  );
}
