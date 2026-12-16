import Header from "./components/Header";
import EmailDock from "./components/EmailDock";
import Home from "./sections/Home";
import CounterflowProjects from "./sections/CounterflowProjects";
import CounterflowSkills from "./sections/CounterflowSkills";
import Journey from "./sections/Journey";
import Contact from "./sections/Contact";

const resumePath = "documents/Nilesh-Kumar-Resume.pdf";

const files = Object.keys(
  import.meta.glob("/public/documents/*.pdf")
);

const resumeUrl = files.includes(`/public/${resumePath}`)
  ? import.meta.env.BASE_URL + resumePath
  : undefined;

export default function App() {
  return (
    <>
      <Header resumeUrl={resumeUrl} />

      <main id="main-content" tabIndex={-1}>
        <Home workAvailable />
        <CounterflowProjects />
        <CounterflowSkills />
        <Journey resumeUrl={resumeUrl} />
        <Contact />
      </main>

      <EmailDock />
    </>
  );
}