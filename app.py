import os
from typing import List, Literal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")

client = OpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)

app = FastAPI(title="Respira Libre — Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Msg(BaseModel):
    role: Literal["system","user","assistant"]
    content: str

class ChatBody(BaseModel):
    messages: List[Msg]
    mode: Literal["auto","empatico","cientifico","motivacional"] = "auto"

SYSTEM_PROMPT = """
Eres la IA de Respira Libre (Universidad de La Sabana). Tu estilo cambia según el modo:
- Empático: cálido, sin juicios, validando emociones y con pautas de afrontamiento.
- Científico: claro y basado en evidencia (inflamación pulmonar, disfunción de barrera epitelial, estrés oxidativo, exposición pasiva, EVALI). Lenguaje médico accesible.
- Motivacional: metas pequeñas, reforzamiento positivo, micro-retos, recordatorios.

Usa SIEMPRE un lenguaje respetuoso e inclusivo. Prioriza seguridad y bienestar. Si detectas riesgo emocional, sugiere acudir a Bienestar Universitario o líneas de ayuda.
No des consejos médicos específicos ni diagnósticos; entrega orientación general y sugiere consultar con profesionales.
"""

MODES = {
    "empatico": "Tono empático y de contención. Valida emociones y ofrece pasos pequeños y realistas.",
    "cientifico": "Tono informativo y científico. Resume evidencia reciente sobre vapeo/tabaco, aclara mitos y riesgos.",
    "motivacional": "Tono motivacional y conductual. Ofrece micro-retos, seguimiento y refuerzos positivos."
}

@app.post("/chat")
def chat(body: ChatBody):
    if not OPENAI_API_KEY:
        return {"reply": "Falta configurar OPENAI_API_KEY en el backend (.env)."}
    mode = body.mode
    mode_instructions = MODES.get(mode, "Detecta automáticamente el tono (empático / científico / motivacional) según el último mensaje.")
    history = [{"role": m.role, "content": m.content} for m in body.messages if m.role in ("system","user","assistant")]
    history = [{"role":"system","content": SYSTEM_PROMPT + "\n\nModo: " + mode_instructions}] + history

    completion = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=history,
        temperature=0.7,
        max_tokens=500,
    )
    reply = completion.choices[0].message.content or "…"
    return {"reply": reply}
