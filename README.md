# AI Hot Comments

This project is now organized as a clear two-part app:

- `frontend/`: Vite app for the browser UI
- `backend/`: Express API and production static file server

The backend serves the built frontend in production, so Render only needs one web service.

## Local run

1. Copy `.env.example` to `.env` if you want a local reference file.
2. Install frontend dependencies: `npm install --prefix frontend`
3. Install backend dependencies: `npm install --prefix backend`
4. Start backend: `npm run dev:backend`
5. Start frontend in another terminal: `npm run dev:frontend`
6. Open `http://localhost:5173`

## Production run

1. Build frontend: `npm run build:frontend`
2. Start backend: `npm run start:backend`
3. Open `http://localhost:8080`

## Render deploy

Render uses the root `render.yaml` and `Dockerfile`.

1. Push this folder as the repository root in GitHub.
2. Create a Render Blueprint from the repository.
3. Set `OPENAI_API_KEY` in Render.
4. Deploy.

If this app lives inside a larger monorepo, update `rootDir` in `render.yaml` to the actual subdirectory before deploying.

## Final structure

```text
ai-hot-comments-render-oneclick-v2/
  backend/
    package.json
    src/index.js
  frontend/
    package.json
    vite.config.js
    index.html
    src/main.js
    src/styles.css
  .env.example
  .gitignore
  Dockerfile
  package.json
  README.md
  render.yaml
```
