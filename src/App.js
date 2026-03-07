import React, { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileError, setFileError] = useState("");
  const [copied, setCopied] = useState(false);
  // ✅ FIX OVERFLOW + FULL BACKGROUND
  useEffect(() => {
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.documentElement.style.overflowX = "hidden";

    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
    document.body.style.minHeight = "100vh";
    document.body.style.background =
      "linear-gradient(-45deg,#0f2027,#203a43,#2c5364,#000000)";
    document.body.style.backgroundSize = "400% 400%";
  }, []);
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;
    if (file.type !== "text/plain") {
      setFileError("File must be a plain text file (.txt)");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setText(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError("Please enter some text");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);
    const handleCopy = () => {
  if (!analysis) return;

  const resultText = `
  Words: ${analysis.words}
  Characters: ${analysis.characters}
  Sentences: ${analysis.sentences}
  Readability: ${analysis.readability_score}
  Grade Level: ${analysis.grade_level}
  Category: ${analysis.category}
  `;

  navigator.clipboard.writeText(resultText);

  setCopied(true);

  setTimeout(() => setCopied(false), 2000);
};

    try {
      const res = await fetch("http://127.0.0.1:5000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setLoading(false);
        return;
      }

      setAnalysis(data);
    } catch {
      setError("Failed to connect to backend");
    }

    setLoading(false);
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={{ margin: 0 }}>🚀 AI Smart Text Analyzer</h1>
        <p style={{ opacity: 0.85, margin: 0 }}>
          Intelligent NLP Dashboard • Major Project Edition
        </p>
      </div>

      <div style={styles.contentWrapper}>
        {/* INPUT */}
        <div style={styles.card}>
          <textarea
            rows={6}
            placeholder="Type or paste your text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={styles.textarea}
          />
          <input
            type="file"
            accept=".txt"
            onChange={handleFileUpload}
            style={{ marginBottom: "15px", color: "white" ,hover:{color:"white"},textShadow:"0 0 5px #151616",borderRadius:"20px",padding:"8px 12px",background:"rgba(255,255,255,0.1)",border:"none",cursor:"pointer",transition:"0.3s" }}
          />
          {fileError && <div style={{color:"red"}}>{fileError}</div>}  


          <button
            onClick={handleAnalyze}
            style={styles.button}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-4px)";
              e.target.style.boxShadow = "0 10px 30px rgba(0,255,200,0.6)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "none";
            }}
          >
            {loading ? "Analyzing..." : "Analyze Text"}
          </button>

          {error && <div style={styles.error}>{error}</div>}
        </div>

        {/* RESULTS */}
        {analysis && (
          <div style={styles.dashboard}>
            <div style={styles.metricGrid}>
              <Metric title="Words" value={analysis.words} />
              <Metric title="Characters" value={analysis.characters} />
              <Metric title="Sentences" value={analysis.sentences} />
              <Metric title="Readability" value={analysis.readability_score?.toFixed(2)} />
              <Metric title="Grade Level" value={analysis.grade_level?.toFixed(2)} />
              <Metric title="Category" value={analysis.category} />
            </div>

            {/* GRAPH */}
            <div style={styles.chartCard}>
              <Bar
                data={{
                  labels: ["Words", "Characters", "Sentences", "Grade"],
                  datasets: [
                    {
                      data: [
                        analysis.words,
                        analysis.characters,
                        analysis.sentences,
                        analysis.grade_level,
                      ],
                      backgroundColor: [
                        "#00f5a0",
                        "#00d9f5",
                        "#ff512f",
                        "#dd2476",
                      ],
                      borderRadius: 12,
                    },
                  ],
                }}
                options={{
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { color: "white" } },
                    y: { ticks: { color: "white" } },
                  },
                }}
              />
            </div>

            {/* KEYWORDS */}
            <div style={styles.section}>
              <h3>Top Keywords</h3>
              <div style={styles.keywordContainer}>
                {analysis.keywords?.map((word, i) => (
                  <span
                    key={i}
                    style={styles.keyword}
                    onMouseEnter={(e) => {
                      e.target.style.transform = "scale(1.1)";
                      e.target.style.boxShadow =
                        "0 6px 20px rgba(255,80,120,0.6)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "scale(1)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>

            {/* NER */}
            {analysis.entities_visualization && (
              <div style={styles.section}>
                <h3>Named Entity Recognition</h3>
                <div
                  dangerouslySetInnerHTML={{
                    __html: analysis.entities_visualization,
                  }}
                  style={styles.entityBox}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const Metric = ({ title, value }) => (
  <div
    style={styles.metricCard}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-8px)";
      e.currentTarget.style.boxShadow =
        "0 20px 60px rgba(0,255,200,0.4)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow =
        "0 20px 50px rgba(0,0,0,0.7)";
    }}
  >
    <h4>{title}</h4>
    <p style={styles.metricValue}>{value}</p>
  </div>
);

const styles = {
  page: {
    minHeight: "100vh",
    fontFamily: "Segoe UI, sans-serif",
    color: "white",
    paddingBottom: "50px",
    overflowX: "hidden",
  },

  header: {
    position: "fixed",
    top: 0,
    width: "100%",
    padding: "20px",
    textAlign: "center",
    backdropFilter: "blur(20px)",
    background: "rgba(0,0,0,0.6)",
    zIndex: 1000,
    boxShadow: "0 8px 30px rgba(0,0,0,0.8)",
  },

  contentWrapper: {
    paddingTop: "140px",
    maxWidth: "1100px",
    margin: "0 auto",
    paddingLeft: "20px",
    paddingRight: "20px",
  },

  card: {
    background: "rgba(255,255,255,0.07)",
    padding: "30px",
    borderRadius: "25px",
    backdropFilter: "blur(30px)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
    marginBottom: "50px",
    transition: "0.3s",
  },

  textarea: {
    width: "100%",
    padding: "18px",
    borderRadius: "15px",
    border: "none",
    fontSize: "15px",
    marginBottom: "20px",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "16px",
    borderRadius: "15px",
    border: "none",
    background: "linear-gradient(90deg,#00f5a0,#00d9f5)",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
    transition: "0.3s",
  },

  dashboard: {
    display: "flex",
    flexDirection: "column",
    gap: "50px",
  },

  metricGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
    gap: "25px",
  },

  metricCard: {
    background: "rgba(255,255,255,0.09)",
    padding: "25px",
    borderRadius: "20px",
    textAlign: "center",
    boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
    transition: "0.3s",
    cursor: "pointer",
  },

  metricValue: {
    fontSize: "24px",
    fontWeight: "bold",
  },

  chartCard: {
    background: "rgba(255,255,255,0.08)",
    padding: "30px",
    borderRadius: "25px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
  },

  section: {
    background: "rgba(255,255,255,0.08)",
    padding: "30px",
    borderRadius: "25px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
  },

  keywordContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },

  keyword: {
    background: "linear-gradient(90deg,#ff512f,#dd2476)",
    padding: "8px 18px",
    borderRadius: "25px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "0.3s",
  },

  entityBox: {
    background: "white",
    padding: "20px",
    borderRadius: "15px",
    overflowX: "auto",
    color: "black",
  },

  error: {
    marginTop: "15px",
    color: "#ff4d4d",
  },
};

export default App;