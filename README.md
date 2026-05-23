# AI Permission

A full-stack data management dashboard for viewing, filtering, searching, and exporting Excel-based permission/clearance data. Built to track Right of Way (ROW) permissions and crossing clearances for infrastructure projects.

## Features

- **Data Dashboard** — View, filter, search, and export permission records from Excel files
- **Virtualized Table** — Handles large datasets efficiently using `react-window`
- **Cascading Filters** — Filter by District, Taluka, Project Code, Crossing Type, and Agreement Status
- **Full-Text Search** — Debounced search across all columns
- **Custom Excel Export** — Grouped permission reports with crossing code summaries
- **Column Visibility** — Toggle columns on/off with persistence to `localStorage`
- **Auto-Refresh** — Backend watches Excel files and reloads data on changes

## Tech Stack

| Layer       | Technology                                                              |
| ----------- | ----------------------------------------------------------------------- |
| Frontend    | React 19, React Router 7, Tailwind CSS 3, Axios, react-window, SheetJS  |
| Backend     | Node.js, Express 4, SheetJS, chokidar (file watcher), esbuild (bundler) |
| Data Source | Excel (.xlsx) files — no database required                              |

## Project Structure

```
AI Permission/
├── AI Permission data/          # Raw Excel data files (gitignored)
├── Back-end AI Permission/      # Express API server
│   ├── app.js                   # Server entry point
│   ├── controllers/             # Route handlers
│   ├── routes/                  # Express routes
│   ├── services/                # Excel reading & caching logic
│   ├── data/                    # Backend data files
│   ├── build.js                 # esbuild dev script
│   └── build-prod.js            # esbuild production script
└── Front-end AI Permission/     # React SPA
    ├── public/                  # Static assets
    ├── src/
    │   ├── components/          # Reusable UI components
    │   ├── layout/              # Layout wrapper with sidebar
    │   ├── pages/               # Route pages (Dashboard, Export, etc.)
    │   └── utils/               # Helper utilities
    ├── build/                   # Production build output
    ├── package.json
    └── tailwind.config.js
```

## Getting Started

### Backend

```bash
cd "Back-end AI Permission"
npm install
npm run dev        # starts on port 5000
```

### Frontend

```bash
cd "Front-end AI Permission"
npm install
npm start          # starts on port 3000
```

The frontend fetches data from `http://localhost:5000/api/data`.

## Build for Production

```bash
# Backend
cd "Back-end AI Permission"
npm run build

# Frontend
cd "Front-end AI Permission"
npm run build
```
