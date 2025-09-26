# Rarotonga Demo: Django + React

This is a demo stack for CARL-style asset dashboards (Rarotonga resort). It includes:
- **Django REST API** with an `Asset` model
- **Data loader** to import the 500-row Excel dataset
- **React (Vite + Tailwind + Recharts)** frontend with KPI cards, tables, and charts

## Prerequisites
- Python 3.10+
- Node 18+ (for the frontend)

## Backend Setup
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

python manage.py makemigrations
python manage.py migrate

# Load sample data (provided in backend/data/rarotonga_demo_data.xlsx)
python manage.py load_demo_data data/rarotonga_demo_data.xlsx

python manage.py runserver
```
API will be on http://127.0.0.1:8000/api/assets/

## Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Open the printed local URL (e.g., http://127.0.0.1:5173). The frontend expects the backend at `http://127.0.0.1:8000`.

## Notes
- CORS is open for demo purposes (`CORS_ALLOW_ALL_ORIGINS=True`). Lock down for production.
- Update `TIME_ZONE` in `backend/settings.py` if needed.
