# Backend API Server

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Place Excel file:**
   - Put your `Full_Data.xlsx` file in the `backend/data/` folder
   - The Excel file should have data in the first sheet

3. **Run the server:**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

## Building for Production

The backend can be bundled into a single `bundle.js` file using esbuild for easier deployment.

### Build the bundle:
   ```bash
   npm run build
   ```

For production (minified):
   ```bash
   npm run build:prod
   ```

This creates:
- `bundle.js` - The bundled application code
- `bundle.js.map` - Source map for debugging (only for dev build)

### Run the bundled version:
   ```bash
   npm run start:bundle
   ```

### Build Configuration:
- Entry point: `app.js`
- Platform: Node.js
- External dependencies: express, cors, xlsx, chokidar (these remain as node_modules)
- Development build: Source maps enabled, minification disabled
- Production build: Source maps disabled, minification enabled

## API Endpoints

### GET /api/data
Returns the Excel data as JSON with last updated timestamp.

Response format:
```json
{
  "success": true,
  "lastUpdated": "2024-04-29T10:00:00.000Z",
  "data": [...],
  "count": 100
}
```

## Features

- **Auto-update:** Uses chokidar to watch the Excel file and automatically update the in-memory cache when the file changes
- **Caching:** Data is cached in memory for fast API responses
- **Error handling:** Proper error handling and logging

## Architecture

- `app.js` - Main Express server
- `routes/` - API route definitions
- `controllers/` - Request handlers
- `services/` - Business logic (Excel reading, caching, file watching)
- `data/` - Excel file storage
