import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import "./index.css";

const call = async (url, options) => {
  const r = await fetch(url, options);
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.detail || "The server did not respond. Is the backend running?");
  return body;
};
const Card = ({ title, children }) => (
  <section className="rounded bg-white p-4 shadow-sm"><h2 className="mb-2 font-bold">{title}</h2>{children}</section>
);

function App() {
  const [data, setData] = useState(null), [busy, setBusy] = useState(""), [error, setError] = useState("");
  const [q, setQ] = useState(""), [answer, setAnswer] = useState("");
  const run = async (label, fn) => {
    setBusy(label); setError("");
    try { await fn(); } catch (e) { setError(e.message); }
    setBusy("");
  };
  const upload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const body = new FormData(); body.append("file", file);
    run("Analysing…", async () => { setData(await call("/api/upload", { method: "POST", body })); setAnswer(""); });
  };
  const ask = () => q.trim() && run("Thinking…", async () => {
    const r = await call("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: data.id, question: q }) });
    setAnswer(r.answer);
  });
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4">
      <h1 className="text-4xl font-extrabold text-teal-800">DataPilot</h1>
      <input type="file" accept=".csv,.xlsx" onChange={upload} disabled={!!busy} className="block w-full rounded border-2 border-dashed border-teal-700 bg-white p-6" />
      <p role="status">{busy}</p>
      {error && <p className="text-red-700">{error}</p>}
      {data && <>
        <Card title="AI summary"><p className="whitespace-pre-wrap">{data.summary}</p></Card>
        <Card title="Findings and cleaning"><ul className="list-disc pl-5">{[...data.findings, ...data.log].map((x, i) => <li key={i}>{x}</li>)}</ul></Card>
        {data.stats.length > 0 && <Card title="Statistics"><div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr>{Object.keys(data.stats[0]).map(k => <th key={k} className="p-1 text-left">{k}</th>)}</tr></thead>
          <tbody>{data.stats.map(r => <tr key={r.column} className="border-t">{Object.entries(r).map(([k, v]) => <td key={k} className="p-1">{v}</td>)}</tr>)}</tbody>
        </table></div></Card>}
        <div className="grid gap-4 md:grid-cols-2">{data.charts.map(c => {
          const Chart = c.type === "line" ? LineChart : BarChart;
          return <Card key={c.title} title={c.title}><ResponsiveContainer height={220}><Chart data={c.data}>
            <XAxis dataKey="x" /><YAxis /><Tooltip />
            {c.type === "line" ? <Line dataKey="y" stroke="#0f766e" /> : <Bar dataKey="y" fill="#0f766e" />}
          </Chart></ResponsiveContainer></Card>;
        })}</div>
        <Card title="Ask about your data">
          <div className="flex gap-2">
            <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && !busy && ask()} className="flex-1 rounded border p-2" aria-label="Question" />
            <button onClick={ask} disabled={!!busy} className="rounded bg-teal-700 px-4 text-white disabled:opacity-50">Ask</button>
          </div>
          <p className="mt-2 whitespace-pre-wrap">{answer}</p>
        </Card>
        <div className="flex gap-4 underline">
          <a href={`/api/report/${data.id}`}>Download report</a>
          <a href={`/api/csv/${data.id}`}>Download cleaned CSV</a>
        </div>
      </>}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
