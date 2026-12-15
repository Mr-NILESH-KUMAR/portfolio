import Header from "./components/Header";
import EmailDock from "./components/EmailDock";

export default function App() {
  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1}>
        <section className="section" id="home">
          <div className="container">

            <p className="section-label">
              B.Tech CSE &nbsp; / &nbsp; BIT Mesra &nbsp; / &nbsp; 2028
            </p>

            <h1 className="section-title">
              Nilesh <span className="accent-text">Kumar</span>
            </h1>

            <p>
              I build full-stack web apps and machine learning tools
              for real-world problems.
            </p>

          </div>
        </section>
      </main>

      <EmailDock />
    </>
  );
}