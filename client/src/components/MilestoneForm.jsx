import { useState } from "react";

export default function MilestoneForm({ milestones, onAdd, onDelete, theme, loading }) {
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");

  const submit = () => {
    if (!label.trim() || !date) return;
    onAdd(label.trim(), date);
    setLabel("");
    setDate("");
  };

  const sorted = [...milestones].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <>
      <label style={{ marginTop: 18 }}>
        Ajouter un jalon (naissance d'un enfant, déménagement, objectif...)
      </label>
      <input
        type="text"
        placeholder="Libellé"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
      />
      <input
        type="date"
        style={{ marginTop: 6 }}
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <button className="addbtn" onClick={submit} disabled={loading}>
        {loading ? "..." : "Ajouter"}
      </button>

      <div className="milestones-list">
        {sorted.map((m) => (
          <div className="milestone-item" key={m.id}>
            <span className="dot" style={{ background: theme.milestone }} />
            <span>
              {m.label} — {new Date(m.date).toLocaleDateString("fr-FR")}
            </span>
            <button onClick={() => onDelete(m.id)}>✕</button>
          </div>
        ))}
      </div>
    </>
  );
}
