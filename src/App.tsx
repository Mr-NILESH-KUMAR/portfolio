import Header from "./components/Header";
import Home from "./sections/Home";
import CounterflowProjects from "./sections/CounterflowProjects";
import EmailDock from "./components/EmailDock";

export default function App() {
  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1}>
        <Home workAvailable />

        <CounterflowProjects />
      </main>

      <EmailDock />
    </>
  );
}