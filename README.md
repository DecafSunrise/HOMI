# HOMI — Home Maintenance Intelligence

Track appliances in your home with purchase dates, age/lifespan tracking, maintenance schedules, and photo records.

## Quick Start

```bash
docker compose up --build
```

Open [http://localhost](http://localhost).

## Features

- **Properties** — organize appliances by home or property
- **Appliance Slots** — named positions (e.g. "Kitchen Refrigerator") with full lineage history — current + all previous units
- **Photo uploads** — attach images to appliances
- **Repair log** — per-appliance repair history with dates, costs, vendor tracking
- **Maintenance tasks** — recurring schedules with due dates, completion tracking, and overdue alerts
- **Lifecycle tracking** — purchase date, computed age, estimated life remaining with progress bar
- **Dark mode** — toggle in sidebar, persisted to localStorage
- **Archive** — view all historically removed appliances

## Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0 (async), SQLite |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Infrastructure | Docker Compose (NGINX + Uvicorn) |

## Development

```bash
# Backend
cd backend
pip install -r requirements.txt
python run.py          # http://localhost:8000

# Frontend
cd frontend
npm install
npm run dev            # http://localhost:5173 (proxies /api to :8000)
```

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/api/properties` | List / create properties |
| GET/PUT/DELETE | `/api/properties/{id}` | Property CRUD |
| GET/POST | `/api/properties/{id}/slots` | List / create slots |
| GET/PUT/DELETE | `/api/slots/{id}` | Slot CRUD |
| GET/POST | `/api/slots/{id}/appliances` | List / create appliances |
| GET/PUT/DELETE | `/api/appliances/{id}` | Appliance CRUD |
| GET/POST | `/api/appliances/{id}/maintenance` | List / create maintenance tasks |
| POST | `/api/maintenance/{id}/complete` | Mark task complete |
| DELETE | `/api/maintenance/{id}` | Delete task |
| GET/POST | `/api/appliances/{id}/photos` | List / upload photos |
| DELETE | `/api/photos/{id}` | Delete photo |

## Project Structure

```
homi/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/       # SQLAlchemy ORM
│   │   ├── schemas/      # Pydantic request/response
│   │   └── routers/       # FastAPI route handlers
│   ├── alembic/          # DB migrations
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # Shared UI (shadcn-style)
│   │   ├── pages/        # Route page components
│   │   ├── api/          # Client + TanStack Query hooks
│   │   └── types/        # TypeScript interfaces
│   ├── Dockerfile        # Multi-stage (node build → nginx)
│   └── nginx.conf
├── data/
│   └── photos/           # Uploaded images
└── docker-compose.yml
```
