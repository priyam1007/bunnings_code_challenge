import { useEffect, useState } from "react";
import "./App.css";
import { fetchSizzlingHotResults } from "./services/sizzlingHotService";

const emptyState = {
  dailyResults: [],
  period: { range: "", topProduct: null },
};

function App() {
  const [data, setData] = useState(emptyState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const results = await fetchSizzlingHotResults();
        // Ignore stale responses if the component unmounts during the fetch.
        if (active) {
          setData(results);
          setError("");
        }
      } catch {
        if (active) {
          setError("Unable to load sizzling hot products.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Bunnings Assignment</p>
        <h1>Sizzling Hot Products</h1>
        <p className="hero-copy">
          Daily winners and the 3-day top product from the supplied input data.
        </p>
      </section>

      {loading ? (
        <div className="panel">Loading results...</div>
      ) : error ? (
        <div className="panel error">{error}</div>
      ) : (
        <div className="content-grid">
          <section className="panel">
            <div className="panel-header">
              <h2>Daily Top Products</h2>
            </div>
            <div className="table">
              <div className="table-row table-head">
                <span>Date</span>
                <span>Top Product</span>
              </div>
              {data.dailyResults.map((row) => (
                <div className="table-row" key={row.date}>
                  <span>{row.date}</span>
                  <span>{row.topProduct?.name || "-"}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel highlight">
            <div className="panel-header">
              <h2>3-Day Top Product</h2>
            </div>
            <p className="period-range">{data.period.range}</p>
            <div className="top-product-card">
              <span className="top-label">Winner</span>
              <strong>{data.period.topProduct?.name || "-"}</strong>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
