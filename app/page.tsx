"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import { z } from "zod";

type ParsedRow = Record<string, string>;

const DEFAULT_TOP_K = 10;

export default function Page() {
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [userCol, setUserCol] = useState<string>("");
  const [itemCol, setItemCol] = useState<string>("");
  const [ratingCol, setRatingCol] = useState<string>("");
  const [positiveThreshold, setPositiveThreshold] = useState<number>(4);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [context, setContext] = useState<Record<string, string>>({});
  const [topK, setTopK] = useState<number>(DEFAULT_TOP_K);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);

  const columns = useMemo(() => (rows[0] ? Object.keys(rows[0]) : []), [rows]);
  const contextColumns = useMemo(() => columns.filter(c => ![userCol, itemCol, ratingCol].includes(c)), [columns, userCol, itemCol, ratingCol]);
  const users = useMemo(() => Array.from(new Set(rows.map(r => r[userCol]).filter(Boolean))), [rows, userCol]);

  function onFile(file: File | null) {
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const data = (res.data as ParsedRow[]).filter(r => Object.keys(r).length > 0);
        setRows(data);
        const keys = data[0] ? Object.keys(data[0]) : [];
        // heuristics
        const guessUser = keys.find(k => /user/i.test(k)) || keys[0] || "userId";
        const guessItem = keys.find(k => /(item|movie)/i.test(k)) || keys[1] || "itemId";
        const guessRating = keys.find(k => /rating/i.test(k)) || keys.find(k => /score/i.test(k)) || "rating";
        setUserCol(guessUser);
        setItemCol(guessItem);
        setRatingCol(guessRating);
        setSelectedUser("");
        setRecommendations([]);
        setMetrics(null);
        setContext({});
      }
    });
  }

  async function runRecommend() {
    if (!rows.length || !userCol || !itemCol || !ratingCol || !selectedUser) return;
    setBusy(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: rows,
          config: { userCol, itemCol, ratingCol, positiveThreshold },
          query: { userId: selectedUser, context, topK }
        })
      });
      const json = await res.json();
      setRecommendations(json.recommendations || []);
    } finally {
      setBusy(false);
    }
  }

  async function runEvaluate() {
    if (!rows.length || !userCol || !itemCol || !ratingCol) return;
    setBusy(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: rows, config: { userCol, itemCol, ratingCol, positiveThreshold, topK } })
      });
      const json = await res.json();
      setMetrics(json.metrics || null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <section style={{ background: "#0f162e", padding: 16, borderRadius: 12, border: "1px solid #1e2a52" }}>
        <h2 style={{ marginTop: 0 }}>1) Load LDOS-CoMoDa CSV</h2>
        <input type="file" accept=".csv" onChange={(e) => onFile(e.target.files?.[0] || null)} />
        {columns.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
            <div>
              <label>User column</label>
              <select value={userCol} onChange={(e) => setUserCol(e.target.value)} style={{ width: '100%' }}>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label>Item column</label>
              <select value={itemCol} onChange={(e) => setItemCol(e.target.value)} style={{ width: '100%' }}>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label>Rating column</label>
              <select value={ratingCol} onChange={(e) => setRatingCol(e.target.value)} style={{ width: '100%' }}>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        )}
        <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
          <label>Positive threshold</label>
          <input type="number" value={positiveThreshold} onChange={e => setPositiveThreshold(parseFloat(e.target.value))} style={{ width: 80 }} />
          <label>Top-K</label>
          <input type="number" value={topK} onChange={e => setTopK(parseInt(e.target.value))} style={{ width: 80 }} />
        </div>
      </section>

      {users.length > 0 && (
        <section style={{ marginTop: 16, background: "#0f162e", padding: 16, borderRadius: 12, border: "1px solid #1e2a52" }}>
          <h2 style={{ marginTop: 0 }}>2) Recommend</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label>User</label>
              <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
                <option value="">Select user</option>
                {users.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Context features</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(160px, 1fr))', gap: 8 }}>
                {contextColumns.map(col => (
                  <div key={col}>
                    <small style={{ color: '#9ba7b0' }}>{col}</small>
                    <input
                      placeholder={`value for ${col}`}
                      value={context[col] || ""}
                      onChange={(e) => setContext({ ...context, [col]: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <button disabled={busy} onClick={runRecommend} style={{ padding: '8px 12px' }}>Recommend</button>
          </div>
          {recommendations.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ margin: 0 }}>Top {topK} items</h3>
              <ol>
                {recommendations.map((r, idx) => (
                  <li key={idx}>
                    <code>{r.itemId}</code> ? score {r.score.toFixed(4)} {r.explanations?.length ? (
                      <details>
                        <summary style={{ cursor: 'pointer' }}>why</summary>
                        <ul>
                          {r.explanations.map((e: string, i: number) => <li key={i}>{e}</li>)}
                        </ul>
                      </details>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {rows.length > 0 && (
        <section style={{ marginTop: 16, background: "#0f162e", padding: 16, borderRadius: 12, border: "1px solid #1e2a52" }}>
          <h2 style={{ marginTop: 0 }}>3) Evaluate compositional generalization</h2>
          <button disabled={busy} onClick={runEvaluate} style={{ padding: '8px 12px' }}>Run LOCO eval</button>
          {metrics && (
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <Metric label="HR@K" value={metrics.hr_at_k?.toFixed(4)} />
              <Metric label="NDCG@K" value={metrics.ndcg_at_k?.toFixed(4)} />
              <Metric label="Transfer uplift" value={metrics.transfer_uplift?.toFixed(4)} />
              <Metric label="# test interactions" value={String(metrics.n_test)} />
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function Metric({ label, value }: { label: string; value?: string }) {
  return (
    <div style={{ background: '#0b1328', border: '1px solid #1e2a52', borderRadius: 12, padding: 12 }}>
      <div style={{ color: '#9ba7b0' }}>{label}</div>
      <div style={{ fontSize: 22 }}>{value ?? '-'}</div>
    </div>
  );
}
