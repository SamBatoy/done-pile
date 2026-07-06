import { useState, useEffect, useRef } from "react";

// The Done Pile — a record of things finished. Proof that accumulates.
// Persists across sessions via window.storage.

const STORAGE_KEY = "donepile:entries:v1";

const SEED = [
  {
    id: "seed-inventory",
    title: "Lab Inventory Management System",
    felt:
      "Voice assistant taking real actions, the shelf map, QR scanning, photo-to-identify, Gmail — the whole thing running. I really felt like I pulled something off.",
    date: "2026-07-05",
  },
];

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

// small deterministic tilt for each stamp, so it feels hand-pressed
function tiltFor(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 1000;
  return (h / 1000) * 5 - 2.5; // -2.5deg .. +2.5deg
}

export default function DonePile() {
  const [entries, setEntries] = useState(null); // null = loading
  const [title, setTitle] = useState("");
  const [felt, setFelt] = useState("");
  const [justAdded, setJustAdded] = useState(null);
  const titleRef = useRef(null);

  // load (and seed on first ever run)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        const parsed = res ? JSON.parse(res.value) : null;
        if (alive) {
          if (parsed && parsed.length) {
            setEntries(parsed);
          } else {
            setEntries(SEED);
            await window.storage.set(STORAGE_KEY, JSON.stringify(SEED));
          }
        }
      } catch {
        // first run / no key yet — start the pile
        if (alive) {
          setEntries(SEED);
          try {
            await window.storage.set(STORAGE_KEY, JSON.stringify(SEED));
          } catch {}
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function add() {
    const t = title.trim();
    if (!t) {
      titleRef.current && titleRef.current.focus();
      return;
    }
    const entry = {
      id: `e-${Date.now()}`,
      title: t,
      felt: felt.trim(),
      date: todayISO(),
    };
    const next = [entry, ...entries];
    setEntries(next);
    setTitle("");
    setFelt("");
    setJustAdded(entry.id);
    setTimeout(() => setJustAdded(null), 1200);
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  const count = entries ? entries.length : 0;

  return (
    <div className="dp-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Space+Mono:wght@400;700&display=swap');

        .dp-root {
          --paper: #ECE5D6;
          --paper-hi: #F3EEE2;
          --ink: #16130C;
          --ink-soft: #6A6252;
          --rule: #D3C9B4;
          --stamp: #1C39BB;
          min-height: 100vh;
          background:
            radial-gradient(120% 80% at 50% -10%, var(--paper-hi), var(--paper) 60%);
          color: var(--ink);
          font-family: 'Space Mono', ui-monospace, monospace;
          padding: 40px 20px 80px;
          box-sizing: border-box;
        }
        .dp-wrap { max-width: 640px; margin: 0 auto; }

        .dp-eyebrow {
          font-size: 11px; letter-spacing: 0.32em; text-transform: uppercase;
          color: var(--ink-soft); margin: 0 0 18px;
        }
        .dp-count {
          font-family: 'Archivo', sans-serif; font-weight: 800;
          font-size: clamp(72px, 18vw, 132px); line-height: 0.86;
          letter-spacing: -0.03em; margin: 0;
          font-variant-numeric: tabular-nums;
        }
        .dp-count b { color: var(--stamp); }
        .dp-headline {
          font-family: 'Archivo', sans-serif; font-weight: 600;
          font-size: 18px; letter-spacing: -0.01em; margin: 10px 0 2px;
        }
        .dp-sub {
          font-size: 13px; color: var(--ink-soft); margin: 0 0 32px;
          max-width: 46ch; line-height: 1.55;
        }

        .dp-add {
          border: 1.5px solid var(--ink); background: transparent;
          padding: 16px; margin-bottom: 40px;
        }
        .dp-add label {
          display: block; font-size: 10px; letter-spacing: 0.22em;
          text-transform: uppercase; color: var(--ink-soft); margin-bottom: 7px;
        }
        .dp-input, .dp-felt {
          width: 100%; box-sizing: border-box; background: var(--paper-hi);
          border: 1px solid var(--rule); color: var(--ink);
          font-family: 'Space Mono', monospace; font-size: 14px;
          padding: 11px 12px; outline: none; border-radius: 0;
        }
        .dp-felt { margin-top: 12px; font-size: 13px; resize: vertical; min-height: 44px; }
        .dp-input:focus, .dp-felt:focus { border-color: var(--stamp); box-shadow: 0 0 0 2px rgba(28,57,187,0.16); }
        .dp-btn {
          margin-top: 12px; width: 100%; cursor: pointer;
          font-family: 'Archivo', sans-serif; font-weight: 800;
          letter-spacing: 0.06em; text-transform: uppercase; font-size: 13px;
          color: #fff; background: var(--stamp); border: none;
          padding: 13px 16px; border-radius: 0;
          transition: transform 0.08s ease, background 0.15s ease;
        }
        .dp-btn:hover { background: #16309e; }
        .dp-btn:active { transform: translateY(1px); }
        .dp-btn:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

        .dp-ledgerhead {
          display: flex; align-items: baseline; justify-content: space-between;
          border-bottom: 1.5px solid var(--ink); padding-bottom: 8px; margin-bottom: 4px;
        }
        .dp-ledgerhead span:first-child {
          font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase; font-weight: 700;
        }
        .dp-ledgerhead span:last-child { font-size: 11px; color: var(--ink-soft); letter-spacing: 0.1em; }

        .dp-entry {
          position: relative; display: grid; grid-template-columns: 62px 1fr;
          gap: 16px; padding: 22px 0; border-bottom: 1px solid var(--rule);
        }
        .dp-date { text-align: left; padding-top: 2px; }
        .dp-date .d { font-family: 'Archivo', sans-serif; font-weight: 800; font-size: 26px; line-height: 1; }
        .dp-date .m { font-size: 10px; letter-spacing: 0.18em; color: var(--ink-soft); margin-top: 4px; }
        .dp-date .y { font-size: 10px; letter-spacing: 0.14em; color: var(--rule); margin-top: 1px; }

        .dp-body .t {
          font-family: 'Archivo', sans-serif; font-weight: 600; font-size: 17px;
          letter-spacing: -0.01em; line-height: 1.25; padding-right: 84px;
        }
        .dp-body .f {
          font-size: 12.5px; color: var(--ink-soft); line-height: 1.6; margin-top: 8px; padding-right: 40px;
        }

        .dp-stamp {
          position: absolute; top: 20px; right: 2px;
          font-family: 'Archivo', sans-serif; font-weight: 800;
          font-size: 11px; letter-spacing: 0.14em; color: var(--stamp);
          border: 2px solid var(--stamp); padding: 3px 7px;
          border-radius: 2px; opacity: 0.82;
          mix-blend-mode: multiply;
        }

        .dp-pop { animation: dpPop 0.5s cubic-bezier(.2,1.3,.5,1) both; }
        @keyframes dpPop {
          0% { transform: scale(1.5) rotate(var(--tilt)); opacity: 0; }
          60% { opacity: 0.9; }
          100% { transform: scale(1) rotate(var(--tilt)); opacity: 0.82; }
        }
        .dp-foot { margin-top: 40px; font-size: 11px; color: var(--ink-soft); line-height: 1.7; letter-spacing: 0.02em; }
        .dp-loading { font-size: 13px; color: var(--ink-soft); letter-spacing: 0.1em; }

        @media (prefers-reduced-motion: reduce) {
          .dp-btn, .dp-pop { transition: none; animation: none; }
        }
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
              <button className="dp-btn" onClick={add}>
                Enter into the record
              </button>
            </div>

            <div className="dp-ledgerhead">
              <span>Record of finished things</span>
              <span>newest first</span>
            </div>

            <div>
              {entries.map((e) => {
                const { day, mon, year } = fmtDate(e.date);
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
              Saved on your device and here when you come back. Add to it every
              time you finish something — small counts. When the pile is tall
              enough, a problem worth building on usually shows up in it on its
              own.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
