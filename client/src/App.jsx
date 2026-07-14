import { useEffect, useState, useCallback } from "react";
import Controls from "./components/Controls.jsx";
import Grid from "./components/Grid.jsx";
import MilestoneForm from "./components/MilestoneForm.jsx";
import { THEMES } from "./themes.js";

function defaultBirthdate() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 30);
  return d.toISOString().slice(0, 10);
}

export default function App() {
  const [birthdate, setBirthdate] = useState(defaultBirthdate());
  const [expectancy, setExpectancy] = useState(90);
  const [theme, setTheme] = useState("ocean");
  const [stats, setStats] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadMilestones = useCallback(async () => {
    try {
      const res = await fetch("/api/milestones");
      if (!res.ok) throw new Error("échec du chargement des jalons");
      setMilestones(await res.json());
      setError(null);
    } catch (e) {
      setError(e.message + " — le serveur (npm run dev --prefix server) tourne-t-il ?");
    }
  }, []);

  const loadStats = useCallback(async () => {
    if (!birthdate) return;
    try {
      const params = new URLSearchParams({ birthdate, expectancy: String(expectancy) });
      const res = await fetch(`/api/stats?${params}`);
      if (!res.ok) throw new Error("échec du calcul des stats");
      setStats(await res.json());
      setError(null);
    } catch (e) {
      setError(e.message + " — le serveur (npm run dev --prefix server) tourne-t-il ?");
    }
  }, [birthdate, expectancy]);

  useEffect(() => { loadMilestones(); }, [loadMilestones]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const addMilestone = async (label, date) => {
    setLoading(true);
    try {
      const res = await fetch("/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, date }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "échec de l'ajout");
      await loadMilestones();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteMilestone = async (id) => {
    try {
      const res = await fetch(`/api/milestones/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) throw new Error("échec de la suppression");
      await loadMilestones();
    } catch (e) {
      setError(e.message);
    }
  };

  const themeObj = THEMES[theme];
  const birth = birthdate ? new Date(birthdate) : null;

  return (
    <div className="app">
      <h1>Ta vie en semaines</h1>
      <p className="tagline">
        Chaque carré = une semaine. Une grille pour visualiser le temps qui passe — jalons
        persistés côté serveur.
      </p>

      <div className="layout">
        <div className="panel controls">
          <Controls
            birthdate={birthdate}
            setBirthdate={setBirthdate}
            expectancy={expectancy}
            setExpectancy={setExpectancy}
            theme={theme}
            setTheme={setTheme}
            stats={stats}
          />
          <MilestoneForm
            milestones={milestones}
            onAdd={addMilestone}
            onDelete={deleteMilestone}
            theme={themeObj}
            loading={loading}
          />
          {error && <div className="error">{error}</div>}
        </div>

        {stats && birth && (
          <Grid
            birth={birth}
            totalWeeks={stats.totalWeeks}
            livedWeeks={stats.livedWeeks}
            milestones={milestones}
            theme={themeObj}
          />
        )}
      </div>

      <p className="footnote">
        *Estimation basée sur l'espérance de vie renseignée — à titre indicatif, pas une prédiction.
      </p>
    </div>
  );
}
