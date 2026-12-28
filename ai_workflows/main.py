import asyncio
import json
from pathlib import Path
import os
import fitz  # PyMuPDF
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from google import genai
from google.genai import types

from app.schemas import ContractAuditReport
from app.agents.baseline import run_baseline_audit, PLAYBOOK_PROMPT
from app.agents.decision_router import fast_decision_triage
from app.agents.workers import WORKER_PROMPTS, _run_single_worker
from app.agents.orchestrator import ORCHESTRATOR_SYSTEM, RULE_MAP, _build_fast_path_report

BASE_DIR = Path(__file__).resolve().parent.parent
app = FastAPI(title="5-Sigma Legal Contract Auditor")
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")

neon_client = genai.Client(api_key=os.environ.get("GEMINI_HACKATHON_API_KEY"))


def extract_document_text(filename: str, raw_bytes: bytes) -> str:
    """Extracts plain text from uploaded .pdf or .txt/.htm files."""
    if filename.lower().endswith(".pdf"):
        doc = fitz.open(stream=raw_bytes, filetype="pdf")
        return "\n\n".join(page.get_text("text") for page in doc)
    return raw_bytes.decode("utf-8", errors="ignore")


def sse_event(event_type: str, payload: dict) -> str:
    return f"data: {json.dumps({'type': event_type, **payload})}\n\n"


@app.get("/", response_class=HTMLResponse)
async def serve_spa():
    return (BASE_DIR / "static" / "index.html").read_text(encoding="utf-8")


@app.post("/api/analyze-stream")
async def analyze_stream(file: UploadFile = File(...)):
    raw_bytes = await file.read()
    filename = file.filename or "contract.txt"
    contract_text = extract_document_text(filename, raw_bytes)

    async def event_generator():
        # Start baseline task in background so it doesn't block live System 1 / System 2 UI updates
        baseline_task = asyncio.create_task(run_baseline_audit(contract_text))

        # --- STAGE 1: System 1 Decisions Gate (~200ms) ---
        yield sse_event("status", {
            "stage": "system1",
            "msg": f"Extracted {len(contract_text):,} chars from {filename}. Running System 1 Decisions Gate (gemini-decision-1)..."
        })

        triage = await fast_decision_triage(contract_text)
        decisions = triage["decisions"]
        escalate = triage["escalate_to_managed_agents"]

        # Format individual decision pills for immediate rendering
        decision_items = []
        for q_key, rule_id in RULE_MAP.items():
            d = decisions[q_key]
            decision_items.append({
                "key": q_key,
                "label": rule_id,
                "flagged": bool(d["value"]),
                "probability": d["probability"],
                "confidence": d["confidence"],
            })
        decision_items.append({
            "key": "has_override_complexity",
            "label": "OVERRIDE COMPLEXITY",
            "flagged": bool(decisions["has_override_complexity"]["value"]),
            "probability": decisions["has_override_complexity"]["probability"],
            "confidence": decisions["has_override_complexity"]["confidence"],
        })

        yield sse_event("decisions_ready", {
            "escalated": escalate,
            "risk_score": decisions["overall_risk_score"]["value"],
            "items": decision_items,
        })

        trace_logs = [{
            "worker_name": "System1_Decisions_Gate",
            "extracted_clauses": [f"Overall Risk Score: {decisions['overall_risk_score']['value']}/5"],
            "potential_conflicts": [
                f"{item['label']}: flagged={item['flagged']} (p={item['probability']}, conf={item['confidence']})"
                for item in decision_items if item["flagged"] or item["confidence"] < 0.85
            ],
        }]

        # --- FAST-PATH EXIT (Clean Contract) ---
        if not escalate:
            yield sse_event("status", {
                "stage": "fastpath",
                "msg": "High-confidence PASS across all 5 rules with no override traps. Bypassing heavy agents..."
            })
            hybrid_report = _build_fast_path_report(triage)
            baseline_report = await baseline_task

            yield sse_event("done", {
                "route": "Fast-Path (Decisions API Only)",
                "managed_score": f"{5 - len(hybrid_report.detected_traps)}/5 Passed (Caught: {', '.join(hybrid_report.detected_traps) or 'None'})",
                "baseline_score": f"{5 - len(baseline_report.detected_traps)}/5 Passed (Caught: {', '.join(baseline_report.detected_traps) or 'None'})",
                "cured_exceptions": [],
                "verdicts": [v.model_dump() for v in hybrid_report.verdicts],
            })
            return

        # --- STAGE 2: Parallel Gemini 4 Hydrogen Sub-Workers (Live as_completed stream) ---
        yield sse_event("status", {
            "stage": "system2_workers",
            "msg": "Escalated to System 2: Dispatching 4 parallel Gemini 4 Hydrogen sub-workers..."
        })

        worker_tasks = [
            asyncio.create_task(_run_single_worker(name, prompt, contract_text))
            for name, prompt in WORKER_PROMPTS.items()
        ]

        completed_count = 0
        for finished_task in asyncio.as_completed(worker_tasks):
            worker_res = await finished_task
            completed_count += 1
            w_dict = worker_res.model_dump()
            trace_logs.append(w_dict)

            yield sse_event("worker_done", {
                "completed": completed_count,
                "total": len(worker_tasks),
                "worker_name": w_dict["worker_name"],
                "extracted_clauses": w_dict["extracted_clauses"],
                "potential_conflicts": w_dict["potential_conflicts"],
            })

        # --- STAGE 3: Gemini 4 Neon Orchestrator Synthesis ---
        yield sse_event("status", {
            "stage": "system2_orchestrator",
            "msg": "All 4 sub-workers complete. Synthesizing cross-clause dependency graph with Gemini 4 Neon..."
        })

        evidence_bundle = json.dumps(trace_logs, indent=2)
        neon_resp = await neon_client.aio.models.generate_content(
            model="gemini-4-neon",
            contents=[
                ORCHESTRATOR_SYSTEM,
                PLAYBOOK_PROMPT,
                f"TRIAGE & SUB-AGENT EXTRACTED EVIDENCE:\n{evidence_bundle}",
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ContractAuditReport,
                temperature=0.0,
            ),
        )
        hybrid_report = ContractAuditReport.model_validate_json(neon_resp.text)
        baseline_report = await baseline_task

        yield sse_event("done", {
            "route": "Escalated to Gemini 4 Sub-Agents",
            "managed_score": f"{5 - len(hybrid_report.detected_traps)}/5 Passed (Caught: {', '.join(hybrid_report.detected_traps) or 'None'})",
            "baseline_score": f"{5 - len(baseline_report.detected_traps)}/5 Passed (Caught: {', '.join(baseline_report.detected_traps) or 'None'})",
            "cured_exceptions": hybrid_report.cured_exceptions,
            "verdicts": [v.model_dump() for v in hybrid_report.verdicts],
        })

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.get("/api/eval-results")
async def get_eval_results():
    results_file = BASE_DIR / "data" / "eval_results.json"
    if results_file.exists():
        return json.loads(results_file.read_text(encoding="utf-8"))
    return {
        "error": "No benchmark results found yet. Run `make eval` to populate data/eval_results.json."
    }
