# Respira Libre — Backend (FastAPI)

## Requisitos
- Python 3.10+
- Clave de OpenAI en `.env`

## Instalación y ejecución
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # y edita OPENAI_API_KEY
uvicorn app:app --reload --port 8000
```

Endpoint de chat: `POST http://localhost:8000/chat`

## Variables de entorno
- `OPENAI_API_KEY` (obligatoria)
- `OPENAI_MODEL` (opcional, por defecto `gpt-4o-mini`)
- `OPENAI_BASE_URL` (opcional)
