import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";

// The Done Pile — a record of things finished. Proof that accumulates.
// Synced across devices via Supabase (no login; one shared pile).

const SEED = {
  title: "Lab Inventory Management System",
  felt:
    "Voice assistant taking real actions, the shelf map, QR scanning, photo-to-identify, Gmail — the whole thing running. I really felt like I pulled something off.",
  entry_date: "2026-07-05",
};

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

function todayISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return { day: String(d).padStart(2, "0"), mon: MONTHS[m - 1], year: y };
}

function tiltFor(id) {
  let h = 0;
  const s = String(id);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000;
  return (h / 1000) * 5 - 2.5;
}

export default function App() {
  const [entries, setEntries] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [felt, setFelt] = useState("");
  const [saving, setSaving] = useState(false);
  const [justAdded, setJustAdded] = useState(null);
  const titleRef = useRef(null);

  async function fetchEntries() {
    const { data, error } = await supabase
      .from("entries")
      .select("*")
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        let data = await fetchEntries();
        if (data.length === 0) {
          await supabase.from("entries").insert(SEED);
          data = await fetchEntries();
        }
        if (alive) setEntries(data);
      } catch (e) {
        if (alive) {
          setError(
            "Couldn't reach the pile. Check your Supabase URL/key and that the table exists."
          );
          setEntries([]);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function add() {
    const t = title.trim();
    if (!t || saving) {
      titleRef.current && titleRef.current.focus();
      return;
    }
    setSaving(true);
    try {
      const row = { title: t, felt: felt.trim(), entry_date: todayISO() };
      const { data, error } = await supabase
        .from("entries")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      setEntries([data, ...(entries || [])]);
      setTitle("");
      setFelt("");
      setJustAdded(data.id);
      setTimeout(() => setJustAdded(null), 1200);
    } catch (e) {
      setError("Couldn't save that one. Try again in a moment.");
    } finally {
      setSaving(false);
    }
  }

  const count = entries ? entries.length : 0;

  return (
    <div className="dp-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Space+Mono:wght@400;700&display=swap');

        * { -webkit-tap-highlight-color: transparent; }
        html, body { margin: 0; }

        .dp-root {
          --paper: #ECE5D6;
          --paper-hi: #F3EEE2;
          --ink: #16130C;
          --ink-soft: #6A6252;
          --rule: #D3C9B4;
          --stamp: #1C39BB;
          min-height: 100vh;
          background: radial-gradient(120% 80% at 50% -10%, var(--paper-hi), var(--paper) 60%);
          color: var(--ink);
          font-family: 'Space Mono', ui-monospace, monospace;
          padding: 40px 20px calc(80px + env(safe-area-inset-bottom));
          box-sizing: border-box;
        }
        .dp-wrap { max-width: 640px; margin: 0 auto; }

        .dp-eyebrow { font-size: 11px; letter-spacing: 0.32em; text-transform: uppercase; color: var(--ink-soft); margin: 0 0 18px; }
        .dp-count { font-family: 'Archivo', sans-serif; font-weight: 800; font-size: clamp(72px, 18vw, 132px); line-height: 0.86; letter-spacing: -0.03em; margin: 0; font-variant-numeric: tabular-nums; }
        .dp-count b { color: var(--stamp); }
        .dp-headline { font-family: 'Archivo', sans-serif; font-weight: 600; font-size: 18px; letter-spacing: -0.01em; margin: 10px 0 2px; }
        .dp-sub { font-size: 13px; color: var(--ink-soft); margin: 0 0 32px; max-width: 46ch; line-height: 1.55; }

        .dp-err { border: 1.5px solid #B23A2E; color: #B23A2E; padding: 10px 12px; font-size: 12px; margin-bottom: 24px; }

        .dp-add { border: 1.5px solid var(--ink); background: transparent; padding: 16px; margin-bottom: 40px; }
        .dp-add label { display: block; font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ink-soft); margin-bottom: 7px; }
        .dp-input, .dp-felt { width: 100%; box-sizing: border-box; background: var(--paper-hi); border: 1px solid var(--rule); color: var(--ink); font-family: 'Space Mono', monospace; font-size: 16px; padding: 11px 12px; outline: none; border-radius: 0; }
        .dp-felt { margin-top: 12px; font-size: 14px; resize: vertical; min-height: 44px; }
        .dp-input:focus, .dp-felt:focus { border-color: var(--stamp); box-shadow: 0 0 0 2px rgba(28,57,187,0.16); }
        .dp-btn { margin-top: 12px; width: 100%; cursor: pointer; font-family: 'Archivo', sans-serif; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; font-size: 13px; color: #fff; background: var(--stamp); border: none; padding: 14px 16px; border-radius: 0; transition: transform 0.08s ease, background 0.15s ease; }
        .dp-btn:hover { background: #16309e; }
        .dp-btn:active { transform: translateY(1px); }
        .dp-btn:disabled { opacity: 0.55; cursor: default; }
        .dp-btn:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

        .dp-ledgerhead { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1.5px solid var(--ink); padding-bottom: 8px; margin-bottom: 4px; }
        .dp-ledgerhead span:first-child { font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase; font-weight: 700; }
        .dp-ledgerhead span:last-child { font-size: 11px; color: var(--ink-soft); letter-spacing: 0.1em; }

        .dp-entry { position: relative; display: grid; grid-template-columns: 62px 1fr; gap: 16px; padding: 22px 0; border-bottom: 1px solid var(--rule); }
        .dp-date { text-align: left; padding-top: 2px; }
        .dp-date .d { font-family: 'Archivo', sans-serif; font-weight: 800; font-size: 26px; line-height: 1; }
        .dp-date .m { font-size: 10px; letter-spacing: 0.18em; color: var(--ink-soft); margin-top: 4px; }
        .dp-date .y { font-size: 10px; letter-spacing: 0.14em; color: var(--rule); margin-top: 1px; }

        .dp-body .t { font-family: 'Archivo', sans-serif; font-weight: 600; font-size: 17px; letter-spacing: -0.01em; line-height: 1.25; padding-right: 84px; }
        .dp-body .f { font-size: 12.5px; color: var(--ink-soft); line-height: 1.6; margin-top: 8px; padding-right: 40px; }

        .dp-stamp { position: absolute; top: 20px; right: 2px; font-family: 'Archivo', sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.14em; color: var(--stamp); border: 2px solid var(--stamp); padding: 3px 7px; border-radius: 2px; opacity: 0.82; mix-blend-mode: multiply; }

        .dp-pop { animation: dpPop 0.5s cubic-bezier(.2,1.3,.5,1) both; }
        @keyframes dpPop {
          0% { transform: scale(1.5) rotate(var(--tilt)); opacity: 0; }
          60% { opacity: 0.9; }
          100% { transform: scale(1) rotate(var(--tilt)); opacity: 0.82; }
        }
        .dp-foot { margin-top: 40px; font-size: 11px; color: var(--ink-soft); line-height: 1.7; letter-spacing: 0.02em; }
        .dp-loading { font-size: 13px; color: var(--ink-soft); letter-spacing: 0.1em; }

        @media (prefers-reduced-motion: reduce) { .dp-btn, .dp-pop { transition: none; animation: none; } }
        @media (max-width: 480px) {
          .dp-entry { grid-template-columns: 52px 1fr; gap: 12px; }
          .dp-body .t { padding-right: 70px; }
        }
      `}</style>

      <div className="dp-wrap">
        <p className="dp-eyebrow">The Done Pile</p>

        {entries === null ? (
          <p className="dp-loading">Opening the record…</p>
        ) : (
          <>
            <h1 className="dp-count">
              <b>{count}</b>
            </h1>
            <p className="dp-headline">
              {count === 1 ? "thing shipped." : "things shipped."}
            </p>
            <p className="dp-sub">
              Not a to-do list — the opposite. Only finished things go here, and
              nothing gets to be discounted later. Proof that you do, in fact,
              pull things off.
            </p>

            {error ? <div className="dp-err">{error}</div> : null}

            <div className="dp-add">
              <label htmlFor="dp-t">What did you finish?</label>
              <input
                id="dp-t"
                ref={titleRef}
                className="dp-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") add();
                }}
                placeholder="e.g. Shipped the dark-mode theme"
              />
              <textarea
                className="dp-felt"
                value={felt}
                onChange={(e) => setFelt(e.target.value)}
                placeholder="How'd it feel? (optional)"
              />
              <button className="dp-btn" onClick={add} disabled={saving}>
                {saving ? "Stamping…" : "Enter into the record"}
              </button>
            </div>

            <div className="dp-ledgerhead">
              <span>Record of finished things</span>
              <span>newest first</span>
            </div>

            <div>
              {entries.map((e) => {
                const { day, mon, year } = fmtDate(e.entry_date);
                const tilt = tiltFor(e.id);
                return (
                  <div className="dp-entry" key={e.id}>
                    <div className="dp-date">
                      <div className="d">{day}</div>
                      <div className="m">{mon}</div>
                      <div className="y">{year}</div>
                    </div>
                    <div className="dp-body">
                      <div className="t">{e.title}</div>
                      {e.felt ? <div className="f">{e.felt}</div> : null}
                    </div>
                    <div
                      className={`dp-stamp ${justAdded === e.id ? "dp-pop" : ""}`}
                      style={{ "--tilt": `${tilt}deg`, transform: `rotate(${tilt}deg)` }}
                    >
                      SHIPPED
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="dp-foot">
              Synced across your devices. Add to it every time you finish
              something — small counts. When the pile is tall enough, a problem
              worth building on usually shows up in it on its own.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
