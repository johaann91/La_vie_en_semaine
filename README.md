# Ta vie en semaines — full-stack (React + Node)

Visualise ta vie en semaines : une grille où chaque carré est une semaine (~4680 pour 90 ans),
avec des jalons personnalisés (naissance d'un enfant, déménagement, objectif...) persistés côté serveur.

## Stack

- **Backend** : Node.js + Express, API REST, persistance dans un fichier JSON (`server/data.json`)
- **Frontend** : React + Vite, rendu de la grille en `<canvas>`

## Installation

Il te faut Node.js 18+ installé. Depuis la racine du projet :

```bash
npm run install:all
```

Ça installe les dépendances du serveur et du client.

## Lancer le projet

```bash
npm run dev
```

Ça démarre en même temps :
- le serveur Express sur **http://localhost:3001**
- le client React (Vite) sur **http://localhost:5173**

Ouvre http://localhost:5173 dans ton navigateur.

(Si tu préfères deux terminaux séparés : `npm run dev --prefix server` et `npm run dev --prefix client`.)

## API

- `GET /api/milestones` — liste des jalons
- `POST /api/milestones` — ajoute un jalon `{ label, date }`
- `DELETE /api/milestones/:id` — supprime un jalon
- `GET /api/stats?birthdate=YYYY-MM-DD&expectancy=90` — calcule semaines vécues / restantes / % de vie vécue côté serveur

## Structure

```
server/          API Express + data.json (persistance simple par fichier)
client/          App React (Vite)
  src/
    App.jsx
    components/
      Controls.jsx      contrôles (date de naissance, espérance de vie, thème)
      Grid.jsx           rendu canvas de la grille + tooltip
      MilestoneForm.jsx  ajout/suppression des jalons (appelle l'API)
```
