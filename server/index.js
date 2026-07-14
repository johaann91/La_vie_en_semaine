import express from "express";
import cors from "cors";
import { readFile, writeFile } from "fs/promises";
import { randomUUID } from "crypto";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data.json");

const app = express();
app.use(cors());
app.use(express.json());

async function readMilestones() {
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeMilestones(list) {
  await writeFile(DATA_FILE, JSON.stringify(list, null, 2));
}

// --- Milestones CRUD ---

app.get("/api/milestones", async (req, res) => {
  const list = await readMilestones();
  res.json(list);
});

app.post("/api/milestones", async (req, res) => {
  const { label, date } = req.body;
  if (!label || !date) {
    return res.status(400).json({ error: "label et date sont requis" });
  }
  if (isNaN(Date.parse(date))) {
    return res.status(400).json({ error: "date invalide" });
  }
  const list = await readMilestones();
  const milestone = { id: randomUUID(), label: String(label).slice(0, 120), date };
  list.push(milestone);
  await writeMilestones(list);
  res.status(201).json(milestone);
});

app.delete("/api/milestones/:id", async (req, res) => {
  const list = await readMilestones();
  const next = list.filter((m) => m.id !== req.params.id);
  if (next.length === list.length) {
    return res.status(404).json({ error: "jalon introuvable" });
  }
  await writeMilestones(next);
  res.status(204).end();
});

// --- Stats (calcul serveur) ---

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const COLS = 52;

app.get("/api/stats", (req, res) => {
  const { birthdate, expectancy } = req.query;
  if (!birthdate || isNaN(Date.parse(birthdate))) {
    return res.status(400).json({ error: "paramètre birthdate (YYYY-MM-DD) requis" });
  }
  const years = Math.max(1, Math.min(120, parseInt(expectancy) || 90));
  const birth = new Date(birthdate);
  const now = new Date();

  const totalWeeks = years * COLS;
  const livedWeeks = Math.max(0, Math.floor((now - birth) / WEEK_MS));
  const remainingWeeks = Math.max(0, totalWeeks - livedWeeks);
  const ageYears = (now - birth) / (365.25 * 24 * 60 * 60 * 1000);
  const pctLived = totalWeeks > 0 ? (livedWeeks / totalWeeks) * 100 : 0;

  res.json({
    birthdate,
    expectancyYears: years,
    totalWeeks,
    livedWeeks: Math.min(livedWeeks, totalWeeks),
    remainingWeeks,
    ageYears: Number(ageYears.toFixed(2)),
    pctLived: Number(pctLived.toFixed(2)),
  });
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API serveur prête sur http://localhost:${PORT}`);
});
