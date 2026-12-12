# AI HR Assistant

An AI-assisted interview platform with a React frontend and computer-vision utilities for interview monitoring.

## Project structure

- `frontend/app` — React + TypeScript + Vite web application.
- `backend` — Python utilities for face monitoring, head-pose analysis, and cheating detection.
- `data` — Interview question dataset.
- `docs` — Graduation report and notebooks used during data extraction, evaluation, and model fine-tuning.

## Run the frontend

```bash
cd frontend/app
npm install
npm run dev
```

Other useful commands:

```bash
npm run build
npm run lint
```

## Python utilities

Install the required packages in a virtual environment:

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r backend/requirements.txt
```

The monitoring scripts use a local camera. The face-recognition script also expects a private reference image at `backend/faces/ammar.jpg`; this folder is intentionally ignored by Git.

## Notes

The frontend is currently a standalone client application. Any API or database integration should be configured through environment variables rather than committed credentials.

