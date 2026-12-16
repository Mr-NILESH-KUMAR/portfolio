import Header from "./components/Header";
import Home from "./sections/Home";
import CounterflowProjects from "./sections/CounterflowProjects";
import CounterflowSkills from "./sections/CounterflowSkills";
import EmailDock from "./components/EmailDock";
import Journey from "./sections/Journey";
import Contact from "./sections/Contact";

export default function App() {
  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1}>
        <Home workAvailable />

        <CounterflowProjects />

        <CounterflowSkills />
        <Journey />
        <Contact />
      </main>

      <EmailDock />
    </>
  );
}