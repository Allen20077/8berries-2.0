from google.genai import types
import json
import base64
import asyncio
import urllib.request
import urllib.error
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from uuid import uuid4
import re
import shutil
from pathlib import Path
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("8berries.api")
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from .config import CONFIG
from .library import Library
from .agent import execute_agent, execute_agent_stream
from .feature_routes import router as feature_router
from .auth import router as auth_router
from .chat_history import router as chat_history_router

from .database import (
    initialize_database,
    create_task,
    get_task,
    list_tasks,
    update_task,
    delete_task,
    list_task_runs
)
from .schemas import (
    AgentRequest,
    ScheduledTaskCreate,
    ScheduledTaskStatus
)
from .scheduler import (
    initialize_scheduler,
    shutdown_scheduler,
    add_scheduled_task,
    pause_scheduled_task,
    resume_scheduled_task,
    remove_scheduled_task,
    scheduler_status
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("8berries.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database(CONFIG["database_path"])
    logger.info("8Berries database initialized")

    if CONFIG["scheduler_enabled"]:
        initialize_scheduler(CONFIG)
        logger.info("8Berries scheduler started")

    try:
        yield
    finally:
        if CONFIG["scheduler_enabled"]:
            shutdown_scheduler()
            logger.info("8Berries scheduler stopped")


library = Library(CONFIG["workspace"])
app = FastAPI(
    title="8Berries 2.0 API",
    version="2.0.0",
    lifespan=lifespan
)

app.include_router(feature_router)
app.include_router(auth_router)
app.include_router(chat_history_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://8berries-2-0.vercel.app",
        "http://localhost",
        "https://localhost",
        "http://127.0.0.1",
        "https://127.0.0.1",
        "capacitor://localhost",
        "ionic://localhost",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def serialize_task(task):
    if not task:
        return None

    result = dict(task)

    if isinstance(result.get("weekdays"), str):
        result["weekdays"] = json.loads(
            result["weekdays"] or "[]"
        )

    result["allow_file_changes"] = bool(
        result["allow_file_changes"]
    )

    result["allow_checks"] = bool(
        result["allow_checks"]
    )

    return result


def generate_cloudflare_image(prompt: str):
    account_id = CONFIG.get("cloudflare_account_id")
    api_token = CONFIG.get("cloudflare_api_token")

    if not account_id or not api_token:
        raise HTTPException(
            status_code=503,
            detail="Cloudflare Account ID or API token is missing."
        )

    model = CONFIG.get(
        "cloudflare_image_model",
        "@cf/black-forest-labs/flux-1-schnell"
    )

    url = (
        f"https://api.cloudflare.com/client/v4/accounts/"
        f"{account_id}/ai/run/{model}"
    )

    payload = json.dumps({
        "prompt": prompt,
        "steps": 4
    }).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode("utf-8", errors="replace")
        logger.error("Cloudflare image API error: %s", error_body)
        raise RuntimeError(
            f"Cloudflare API returned HTTP {exc.code}: {error_body[:1000]}"
        )

    except Exception as exc:
        logger.exception("Cloudflare image request failed")
        raise RuntimeError(str(exc))

    image_base64 = (result.get("result") or {}).get("image")

    if not image_base64:
        raise RuntimeError(
            f"Cloudflare returned no image: {str(result)[:1000]}"
        )

    return f"data:image/jpeg;base64,{image_base64}"


@app.post("/api/images/generate")
async def generate_image(request: dict):
    prompt = str(request.get("prompt", "")).strip()

    if not prompt:
        raise HTTPException(
            status_code=400,
            detail="Image prompt is required."
        )

    if len(prompt) > 2048:
        raise HTTPException(
            status_code=400,
            detail="Image prompt must not exceed 2048 characters."
        )

    try:
        image = await asyncio.to_thread(
            generate_cloudflare_image,
            prompt
        )

        return {
            "success": True,
            "image": image,
            "provider": "cloudflare",
            "model": CONFIG.get(
                "cloudflare_image_model",
                "@cf/black-forest-labs/flux-1-schnell"
            )
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Cloudflare image generation failed")
        raise HTTPException(
            status_code=502,
            detail=f"Cloudflare image generation failed: {str(exc)}"
        )


def validate_model(model):
    if not CONFIG.get("gemini_api_key"):
        raise HTTPException(
            503,
            "Gemini API key missing. Check backend/.env"
        )

    if not model:
        raise HTTPException(
            400,
            "A Gemini model must be selected"
        )

@app.get("/")
async def home():
    return {
        "application": "8Berries 2.0",
        "status": "running"
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "gemini_configured": bool(CONFIG.get("gemini_api_key")),
        "scheduler": scheduler_status()
    }


@app.get("/api/models")
async def models():
    api_key = CONFIG.get("gemini_api_key")

    if not api_key:
        raise HTTPException(
            503,
            "Gemini API key missing. Check backend/.env"
        )

    client = genai.Client(api_key=api_key)

    try:
        pager = await client.aio.models.list()

        available_models = []

        async for item in pager:
            name = getattr(item, "name", "") or ""

            if "gemini" in name.lower():
                model_id = name.split("/")[-1]

                available_models.append({
                    "id": model_id
                })

        if not available_models:
            raise HTTPException(
                502,
                "No Gemini models were returned by Google."
            )

        default_model = CONFIG.get("model", "")

        if not any(m["id"] == default_model for m in available_models):
            default_model = available_models[0]["id"]

        return {
            "models": available_models,
            "default_model": default_model
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Gemini model retrieval failed")
        raise HTTPException(
            502,
            "Unable to retrieve Gemini models. Check your API key and API access."
        )

    finally:
        await client.aio.aclose()

@app.post("/api/agent")
async def agent(request: AgentRequest):
    validate_model(request.model)

    try:
        result = await execute_agent(
            CONFIG,
            [
                message.model_dump()
                for message in request.messages
            ],
            request.model,
            request.allow_file_changes,
            request.allow_checks
        )

        return result

    except Exception:
        logger.exception("Agent request failed")
        raise HTTPException(
            502,
            "Agent request failed. Check API configuration and model support."
        )

@app.post("/api/agent/stream")
async def agent_stream(request: AgentRequest):
    validate_model(request.model)

    async def event_stream():
        try:
            async for chunk in execute_agent_stream(
                CONFIG,
                [
                    message.model_dump()
                    for message in request.messages
                ],
                request.model,
                request.allow_file_changes,
                request.allow_checks
            ):
                yield chunk

        except Exception:
            logger.exception("Agent stream request failed")

    return StreamingResponse(
        event_stream(),
        media_type="text/plain",
        headers={"X-Accel-Buffering": "no"}
    )

# ==========================================
# SCHEDULE MANAGEMENT
# ==========================================

@app.get("/api/schedules")
async def get_schedules():
    tasks = list_tasks(CONFIG["database_path"])

    return {
        "tasks": [
            serialize_task(task)
            for task in tasks
        ]
    }


@app.post("/api/schedules", status_code=201)
async def create_schedule(request: ScheduledTaskCreate):
    validate_model(request.model)

    task_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()

    task = request.model_dump(mode="json")

    task.update({
        "id": task_id,
        "created_at": now,
        "status": "active",
        "next_run_at": None
    })

    try:
        create_task(CONFIG["database_path"], task)

        try:
            add_scheduled_task(
                get_task(CONFIG["database_path"], task_id)
            )
        except Exception:
            delete_task(CONFIG["database_path"], task_id)
            raise

        return {
            "message": "Scheduled task created",
            "task": serialize_task(
                get_task(CONFIG["database_path"], task_id)
            )
        }


    except Exception as exc:
        logger.exception("Could not create scheduled task")

        raise HTTPException(
            status_code=400,
            detail=f"Could not create schedule: {str(exc)}"
        )



@app.get("/api/schedules/{task_id}")
async def get_schedule(task_id: str):
    task = get_task(CONFIG["database_path"], task_id)

    if not task:
        raise HTTPException(404, "Scheduled task not found")

    return {"task": serialize_task(task)}


@app.put("/api/schedules/{task_id}")
async def replace_schedule(
    task_id: str,
    request: ScheduledTaskCreate
):
    validate_model(request.model)

    existing = get_task(CONFIG["database_path"], task_id)

    if not existing:
        raise HTTPException(404, "Scheduled task not found")

    remove_scheduled_task(task_id)

    values = request.model_dump(mode="json")

    values.update({
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "status": "active",
        "next_run_at": None
    })

    try:
        update_task(
            CONFIG["database_path"],
            task_id,
            values
        )

        updated = get_task(CONFIG["database_path"], task_id)
        add_scheduled_task(updated)

        return {
            "message": "Scheduled task updated",
            "task": serialize_task(
                get_task(CONFIG["database_path"], task_id)
            )
        }

    except Exception:
        logger.exception("Could not update scheduled task")
        raise HTTPException(
            400,
            "Could not update schedule. Check the schedule configuration."
        )


@app.patch("/api/schedules/{task_id}/status")
async def change_schedule_status(
    task_id: str,
    request: ScheduledTaskStatus
):
    task = get_task(CONFIG["database_path"], task_id)

    if not task:
        raise HTTPException(404, "Scheduled task not found")

    if task["schedule_type"] == "once" and task["status"] == "completed":
        raise HTTPException(
            409,
            "A completed one-time task cannot be resumed."
        )

    try:
        if request.status == "paused":
            pause_scheduled_task(task_id)
        else:
            resume_scheduled_task({
                **task,
                "status": "active"
            })

        update_task(
            CONFIG["database_path"],
            task_id,
            {
                "status": request.status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        )

        return {
            "message": f"Task {request.status}",
            "task": serialize_task(
                get_task(CONFIG["database_path"], task_id)
            )
        }

    except Exception:
        logger.exception("Could not change task status")
        raise HTTPException(
            400,
            "Could not change scheduled task status."
        )


@app.delete("/api/schedules/{task_id}")
async def remove_schedule(task_id: str):
    task = get_task(CONFIG["database_path"], task_id)

    if not task:
        raise HTTPException(404, "Scheduled task not found")

    remove_scheduled_task(task_id)
    delete_task(CONFIG["database_path"], task_id)

    return {
        "message": "Scheduled task deleted",
        "id": task_id
    }


@app.get("/api/schedules/{task_id}/runs")
async def get_schedule_runs(task_id: str):
    task = get_task(CONFIG["database_path"], task_id)

    if not task:
        raise HTTPException(404, "Scheduled task not found")

    return {
        "runs": list_task_runs(
            CONFIG["database_path"],
            task_id
        )
    }


@app.get("/api/scheduler/status")
async def get_scheduler_status():
    return scheduler_status()

# ==========================================
# LIBRARY API
# ==========================================

@app.get("/api/library")
async def get_library(
    path: str = Query(default=".")
):
    try:
        return library.list_resources(path)

    except ValueError as exc:
        raise HTTPException(400, str(exc))

    except Exception:
        logger.exception("Library listing failed")
        raise HTTPException(500, "Unable to load library")


@app.get("/api/library/preview")
async def preview_library_file(
    path: str = Query(...)
):
    try:
        return library.read_resource(path)

    except ValueError as exc:
        raise HTTPException(400, str(exc))

    except Exception:
        logger.exception("Library preview failed")
        raise HTTPException(500, "Unable to preview file")


@app.get("/api/library/download")
async def download_library_file(
    path: str = Query(...)
):
    try:
        target = library.get_download_path(path)

        return FileResponse(
            path=target,
            filename=target.name,
            media_type="application/octet-stream"
        )

    except ValueError as exc:
        raise HTTPException(400, str(exc))

    except Exception:
        logger.exception("Library download failed")
        raise HTTPException(500, "Unable to download file")

# ==========================================
# PROJECT WORKSPACE API
# ==========================================

def get_projects_root():
    root = Path(CONFIG["workspace"]).resolve()
    root.mkdir(parents=True, exist_ok=True)
    return root


@app.get("/api/projects")
async def get_projects():
    root = get_projects_root()
    results = []

    blocked = {
        ".git", ".venv", "node_modules",
        "__pycache__", "dist"
    }

    for folder in sorted(root.iterdir()):
        if not folder.is_dir():
            continue

        if folder.name in blocked or folder.name.startswith("."):
            continue

        try:
            files = [
                item for item in folder.rglob("*")
                if item.is_file()
                and not any(
                    part in blocked or part.startswith(".")
                    for part in item.relative_to(folder).parts
                )
            ]

            results.append({
                "name": folder.name,
                "path": folder.name,
                "file_count": len(files),
                "modified_at": folder.stat().st_mtime
            })

        except OSError:
            logger.warning("Could not inspect project: %s", folder)

@app.post("/api/projects", status_code=201)
async def create_project(request: dict):
    name = str(request.get("name", "")).strip()

    if not name or len(name) > 80:
        raise HTTPException(400, "Project name must be 1–80 characters")

    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 _.-]*", name):
        raise HTTPException(400, "Invalid project name")

    root = get_projects_root()
    target = (root / name).resolve()

    if target.parent != root:
        raise HTTPException(400, "Invalid project path")

    if target.exists():
        raise HTTPException(409, "Project already exists")

    try:
        target.mkdir()

        return {
            "status": "created",
            "project": {
                "name": name,
                "path": name,
                "file_count": 0,
                "modified_at": target.stat().st_mtime
            }
        }

    except OSError:
        logger.exception("Project creation failed")
        raise HTTPException(500, "Could not create project folder")

# ==========================================
# PROJECT FILE EXPLORER API
# ==========================================

PROJECT_BLOCKED_DIRS = {
    ".git", ".venv", "node_modules",
    "__pycache__", "dist", ".next"
}


def get_safe_project_path(project_name: str, relative_path: str = ""):
    root = get_projects_root().resolve()

    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 _.-]*", project_name):
        raise HTTPException(400, "Invalid project name")

    project_root = (root / project_name).resolve()

    if project_root.parent != root or not project_root.is_dir():
        raise HTTPException(404, "Project not found")

    if project_root.is_symlink():
        raise HTTPException(403, "Symbolic links are not allowed")

    target = (project_root / relative_path).resolve()

    if target != project_root and project_root not in target.parents:
        raise HTTPException(400, "Invalid project path")

    # Do not allow access through hidden or protected directories
    try:
        parts = target.relative_to(project_root).parts
    except ValueError:
        raise HTTPException(400, "Invalid project path")

    if any(
        part.startswith(".") or part in PROJECT_BLOCKED_DIRS
        for part in parts
    ):
        raise HTTPException(403, "This project path is protected")

    current = project_root
    for part in parts:
        current = current / part
        if current.is_symlink():
            raise HTTPException(403, "Symbolic links are not allowed")

    return project_root, target


@app.get("/api/projects/{project_name}/files")
async def get_project_files(project_name: str, path: str = ""):
    project_root, folder = get_safe_project_path(project_name, path)

    if not folder.exists() or not folder.is_dir():
        raise HTTPException(404, "Folder not found")

    items = []

    try:
        for item in sorted(
            folder.iterdir(),
            key=lambda entry: (not entry.is_dir(), entry.name.lower())
        ):
            if item.is_symlink() or item.name.startswith("."):
                continue

            if item.name in PROJECT_BLOCKED_DIRS:
                continue

            relative = item.relative_to(project_root).as_posix()

            items.append({
                "name": item.name,
                "path": relative,
                "type": "folder" if item.is_dir() else "file",
                "size": item.stat().st_size if item.is_file() else 0,
                "modified_at": item.stat().st_mtime
            })

        return {
            "project": project_name,
            "path": path,
            "items": items
        }

    except OSError:
        logger.exception("Project folder listing failed")
        raise HTTPException(500, "Unable to list project files")


@app.get("/api/projects/{project_name}/file")
async def read_project_file(project_name: str, path: str):
    project_root, target = get_safe_project_path(project_name, path)

    if not target.exists() or not target.is_file():
        raise HTTPException(404, "File not found")

    if target.stat().st_size > 1_000_000:
        raise HTTPException(413, "File is too large to preview")

    try:
        content = target.read_text(encoding="utf-8")

        return {
            "name": target.name,
            "path": target.relative_to(project_root).as_posix(),
            "content": content
        }

    except UnicodeDecodeError:
        raise HTTPException(
            415,
            "This file is binary and cannot be previewed as text"
        )

    except OSError:
        logger.exception("Project file preview failed")
        raise HTTPException(500, "Unable to read project file")