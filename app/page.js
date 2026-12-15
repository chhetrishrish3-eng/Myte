"use client";
import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function generateTest(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    const res = await fetch("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, count }),
    });
    const data = await res.json();
    setQuestions(data.questions || []);
    setLoading(false);
  }

  const score = questions.reduce((acc, q, i) => (answers[i] === q.answer ? acc + 1 : acc), 0);

  return (
    <main style={{ maxWidth: 650, margin: "40px auto", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>AI Practice Test Generator</h1>
      <p style={{ color: "#555", marginBottom: 24 }}>Enter any topic to generate a custom practice quiz.</p>

      <form onSubmit={generateTest} style={{ display: "flex", gap: 10, marginBottom: 30, flexWrap: "wrap" }}>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Biology cell division, Algebra, World History..."
          style={{ flex: 1, minWidth: 220, padding: 12, fontSize: 16, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <select
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          style={{ padding: 12, fontSize: 16, borderRadius: 8, border: "1px solid #ccc" }}
        >
          <option value={5}>5 Questions</option>
          <option value={10}>10 Questions</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "12px 20px", fontSize: 16, borderRadius: 8, background: "#0070f3", color: "#fff", border: "none", cursor: "pointer" }}
        >
          {loading ? "Creating..." : "Make Test"}
        </button>
      </form>

      {questions.map((q, i) => (
        <div key={i} style={{ marginBottom: 24, padding: 16, border: "1px solid #e0e0e0", borderRadius: 10 }}>
          <p style={{ fontWeight: "bold", marginBottom: 12 }}>{i + 1}. {q.question}</p>
          {q.options.map((opt, idx) => {
            const isSelected = answers[i] === idx;
            const isCorrect = q.answer === idx;
            let bg = "#f9f9f9";
            if (submitted) {
              if (isCorrect) bg = "#d4edda";
              else if (isSelected) bg = "#f8d7da";
            } else if (isSelected) bg = "#e0f0ff";

            return (
              <div
                key={idx}
                onClick={() => !submitted && setAnswers({ ...answers, [i]: idx })}
                style={{ padding: 10, marginBottom: 8, borderRadius: 6, background: bg, cursor: "pointer", border: "1px solid #ddd" }}
              >
                {opt}
              </div>
            );
          })}
          {submitted && <p style={{ fontSize: 14, color: "#333", marginTop: 8 }}><strong>Explanation:</strong> {q.explanation}</p>}
        </div>
      ))}

      {questions.length > 0 && !submitted && (
        <button
          onClick={() => setSubmitted(true)}
          style={{ padding: "12px 24px", fontSize: 16, borderRadius: 8, background: "#111", color: "#fff", border: "none", cursor: "pointer" }}
        >
          Submit & Grade Test
        </button>
      )}

      {submitted && (
        <div style={{ padding: 16, background: "#f0f4ff", borderRadius: 8, fontSize: 18, fontWeight: "bold" }}>
          Your Score: {score} / {questions.length}
        </div>
      )}
    </main>
  );
}
