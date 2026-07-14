import { useEffect, useRef, useState } from "react";

const CELL = 12;
const GAP = 3;
const COLS = 52;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function weeksBetween(a, b) {
  return Math.floor((b - a) / WEEK_MS);
}

export default function Grid({ birth, totalWeeks, livedWeeks, milestones, theme }) {
  const canvasRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !birth || isNaN(birth.getTime())) return;
    const ctx = canvas.getContext("2d");
    const rows = Math.ceil(totalWeeks / COLS);

    canvas.width = COLS * (CELL + GAP);
    canvas.height = rows * (CELL + GAP);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const milestoneWeeks = new Set(
      milestones.map((m) => weeksBetween(birth, new Date(m.date)))
    );

    for (let w = 0; w < totalWeeks; w++) {
      const col = w % COLS;
      const row = Math.floor(w / COLS);
      const x = col * (CELL + GAP);
      const y = row * (CELL + GAP);

      let color;
      if (milestoneWeeks.has(w)) color = theme.milestone;
      else if (w === livedWeeks) color = theme.current;
      else if (w < livedWeeks) color = theme.lived;
      else color = theme.future;

      if (w < livedWeeks || milestoneWeeks.has(w) || w === livedWeeks) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, CELL, CELL);
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
      }
    }
  }, [birth?.getTime(), totalWeeks, livedWeeks, milestones, theme]);

  const handleMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || !birth || isNaN(birth.getTime())) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const col = Math.floor(x / (CELL + GAP));
    const row = Math.floor(y / (CELL + GAP));
    const w = row * COLS + col;
    if (col < 0 || col >= COLS || w < 0 || w >= totalWeeks) {
      setTooltip(null);
      return;
    }
    const weekStart = new Date(birth.getTime() + w * WEEK_MS);
    const ageAtWeek = (w / COLS).toFixed(1);
    setTooltip({
      x: e.clientX + 14,
      y: e.clientY + 14,
      text: `Semaine du ${weekStart.toLocaleDateString("fr-FR")} — âge ~${ageAtWeek} ans`,
    });
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "vie-en-semaines.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="panel grid-panel">
      <canvas
        ref={canvasRef}
        onMouseMove={handleMove}
        onMouseLeave={() => setTooltip(null)}
      />
      <div className="legend">
        <span><i className="sw" style={{ background: theme.lived }} />vécue</span>
        <span><i className="sw" style={{ background: theme.current }} />semaine actuelle</span>
        <span><i className="sw" style={{ border: `1px solid ${theme.future}` }} />à venir</span>
        <span><i className="sw" style={{ background: theme.milestone }} />jalon</span>
      </div>
      <button className="addbtn" style={{ marginTop: 12 }} onClick={download}>
        Télécharger en PNG
      </button>
      {tooltip && (
        <div
          id="tooltip"
          style={{ display: "block", left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
