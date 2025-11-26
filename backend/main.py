from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import json
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Truora Ticket Classification API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Conexión a Geminia via Api Key 
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel('gemini-2.0-flash-lite')

#Base de conocimiento
with open("../Knowledge_base.json", "r", encoding="utf-8") as f:
    knowledge_base = json.load(f)

CLIENTES = {
    "TechFin Solutions": {"mrr": 15000, "caso_uso": "Validación de Identidad para Onboarding Digital", "estado": "En Riesgo de Churn"},
    "Retail Express": {"mrr": 5000, "caso_uso": "Asignación de Conversaciones de Soporte", "estado": "Producción"},
    "LegalVerify Corp": {"mrr": 8000, "caso_uso": "Background Checks para Contratación", "estado": "Producción"},
    "Logística Rápida": {"mrr": 2500, "caso_uso": "Validación de Documentos para Entregas", "estado": "En Riesgo de Churn"},
    "Recursos Humanos S.A.": {"mrr": 1200, "caso_uso": "Gestión de Flujos de Validación Interna", "estado": "Producción"},
    "Marketing Cloud": {"mrr": 20000, "caso_uso": "Campañas Masivas de Outbound (WhatsApp)", "estado": "Producción (Alto Consumo)"},
    "E-commerce Global": {"mrr": 7500, "caso_uso": "Chat de Atención al Cliente", "estado": "En Riesgo de Churn"},
    "HealthSecure": {"mrr": 3000, "caso_uso": "Validación de Identidad Remota (Telemedicina)", "estado": "Integración"},
    "Banco del Mañana": {"mrr": 35000, "caso_uso": "Verificación de Antecedentes para Créditos", "estado": "Producción (Crítico)"},
    "Telecom Innova": {"mrr": 6500, "caso_uso": "Notificaciones de Reglas de Negocio (Webhooks)", "estado": "Integración"},
}

ANS = {
    "Crítico": {"primera_respuesta": "15 minutos", "asistencia": "30 minutos", "solucion": "4 horas"},
    "Alto": {"primera_respuesta": "30 minutos", "asistencia": "1 hora", "solucion": "2 días hábiles"},
    "Medio": {"primera_respuesta": "1 hora", "asistencia": "4 horas", "solucion": "5 días hábiles"},
    "Bajo": {"primera_respuesta": "4 horas", "asistencia": "1 día hábil", "solucion": "10 días hábiles"},
}


class TicketInput(BaseModel):
    cliente: str
    titulo: str
    descripcion: str
    porcentaje_usuarios_afectados: int


class TicketClassification(BaseModel):
    prioridad: str
    urgencia: str
    impacto: str
    sla: dict
    categoria: str
    tiempo_estimado_resolucion: str
    confianza: float
    razonamiento: str
    tickets_similares: List[dict]


class FeedbackInput(BaseModel):
    ticket_id: str
    prioridad_corregida: Optional[str] = None
    urgencia_corregida: Optional[str] = None
    comentario: Optional[str] = None


def find_similar_tickets_simple(descripcion: str, top_k: int = 3) -> List[dict]:
    """Encuentra tickets similares usando búsqueda por palabras clave."""
    descripcion_lower = descripcion.lower()
    palabras_clave = set(descripcion_lower.split())
    
    scores = []
    for ticket in knowledge_base:
        ticket_text = f"{ticket['titulo']} {ticket['descripcion']}".lower()
        ticket_palabras = set(ticket_text.split())
        
        # Calcular similitud por palabras en común
        comunes = palabras_clave.intersection(ticket_palabras)
        score = len(comunes) / max(len(palabras_clave), 1)
        
        scores.append({
            "ticket": ticket,
            "score": score
        })
    
    scores.sort(key=lambda x: x["score"], reverse=True)
    
    return [
        {
            "ticket_id": s["ticket"]["ticket_id"],
            "titulo": s["ticket"]["titulo"],
            "prioridad": s["ticket"]["prioridad"],
            "solucion": s["ticket"]["solucion"],
            "tiempo_resolucion": s["ticket"]["tiempo_resolucion"],
            "similitud": round(s["score"] * 100, 1)
        }
        for s in scores[:top_k]
    ]


def classify_ticket(ticket: TicketInput, similar_tickets: List[dict]) -> dict:
    """Clasifica un ticket usando Gemini."""
    
    cliente_info = CLIENTES.get(ticket.cliente, {})
    
    # Construir contexto de tickets similares
    context_tickets = "\n".join([
        f"- {t['titulo']} (Prioridad: {t['prioridad']}, Resolución: {t['tiempo_resolucion']}, Similitud: {t['similitud']}%)"
        for t in similar_tickets
    ])
    
    prompt = f"""Eres un sistema experto de clasificación de tickets de soporte técnico para Truora.

INFORMACIÓN DEL CLIENTE:
- Nombre: {ticket.cliente}
- MRR: ${cliente_info.get('mrr', 'N/A')} USD
- Caso de uso: {cliente_info.get('caso_uso', 'N/A')}
- Estado: {cliente_info.get('estado', 'N/A')}
- Usuarios afectados: {ticket.porcentaje_usuarios_afectados}%

TICKET A CLASIFICAR:
- Título: {ticket.titulo}
- Descripción: {ticket.descripcion}

TICKETS SIMILARES HISTÓRICOS (para referencia):
{context_tickets}

MATRIZ DE IMPACTO:
- Crítico: Caída total del servicio, afecta operación crítica, cliente de alto valor en riesgo
- Alto: Funcionalidad principal degradada, >50% usuarios afectados, cliente importante
- Medio: Funcionalidad secundaria afectada, <50% usuarios, impacto moderado
- Bajo: Consultas, mejoras, bajo impacto operacional

INSTRUCCIONES:
Analiza el ticket y devuelve SOLO un JSON válido (sin markdown, sin ```json```) con:
{{
  "prioridad": "P1 o P2 o P3 o P4",
  "urgencia": "Crítica o Alta o Media o Baja",
  "impacto": "Crítico o Alto o Medio o Bajo",
  "categoria": "categoría técnica del problema",
  "tiempo_estimado_resolucion": "estimación basada en tickets similares",
  "confianza": número entre 0 y 1,
  "razonamiento": "explicación breve"
}}"""

    response = model.generate_content(prompt)
    response_text = response.text.strip()
    
    # Limpiar respuesta si viene con markdown
    if response_text.startswith("```"):
        lines = response_text.split("\n")
        response_text = "\n".join(lines[1:-1])
    
    result = json.loads(response_text)
    return result


@app.get("/")
def root():
    return {"message": "Truora Ticket Classification API", "status": "active"}


@app.get("/clientes")
def get_clientes():
    """Retorna lista de clientes disponibles."""
    return list(CLIENTES.keys())


@app.get("/cliente/{nombre}")
def get_cliente_info(nombre: str):
    """Retorna información de un cliente específico."""
    if nombre not in CLIENTES:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return {"nombre": nombre, **CLIENTES[nombre]}


@app.post("/clasificar", response_model=TicketClassification)
def clasificar_ticket_endpoint(ticket: TicketInput):
    """Clasifica un ticket usando IA con RAG."""
    try:
        print(f"Clasificando ticket: {ticket.titulo}")
        
        similar_tickets = find_similar_tickets_simple(ticket.descripcion)
        print(f"Tickets similares encontrados: {len(similar_tickets)}")
        
        classification = classify_ticket(ticket, similar_tickets)
        print(f"Clasificación obtenida: {classification}")
        
        # Obtener SLA según impacto
        impacto = classification.get("impacto", "Medio")
        sla = ANS.get(impacto, ANS["Medio"])
        
        return TicketClassification(
            prioridad=classification.get("prioridad", "P3"),
            urgencia=classification.get("urgencia", "Media"),
            impacto=impacto,
            sla=sla,
            categoria=classification.get("categoria", "General"),
            tiempo_estimado_resolucion=classification.get("tiempo_estimado_resolucion", "N/A"),
            confianza=classification.get("confianza", 0.7),
            razonamiento=classification.get("razonamiento", ""),
            tickets_similares=similar_tickets
        )
    except Exception as e:
        import traceback
        print(f"ERROR: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/feedback")
def submit_feedback(feedback: FeedbackInput):
    """Recibe feedback sobre una clasificación (para el feedback loop)."""
    return {
        "status": "received",
        "message": "Feedback registrado correctamente",
        "feedback": feedback.dict()
    }


@app.get("/ans")
def get_ans():
    """Retorna la matriz de ANS."""
    return ANS


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
