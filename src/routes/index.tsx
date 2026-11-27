import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { CreativeLab } from "@/components/CreativeLab";
import { Hero } from "@/components/Hero";
import { Learning } from "@/components/Learning";
import { Projects } from "@/components/Projects";
import { SiteShell } from "@/components/SiteShell";
import { ToolkitSection } from "@/components/ToolkitSection";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <SiteShell>
      <Hero />
      <About />
      <Projects />
      <CreativeLab />
      <ToolkitSection />
      <Learning />
      <Contact />
    </SiteShell>
  );
}
