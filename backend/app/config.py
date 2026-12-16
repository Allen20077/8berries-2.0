
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")

IS_VERCEL = os.getenv("VERCEL") == "1"

DEFAULT_WORKSPACE = (
    "/tmp/8berries-workspace"
    if IS_VERCEL
    else "./workspace"
)

WORKSPACE = Path(
    os.getenv("WORKSPACE_ROOT", DEFAULT_WORKSPACE)
).resolve()

WORKSPACE.mkdir(parents=True, exist_ok=True)

DATABASE_PATH = WORKSPACE / "8berries.db"

DEFAULT_ORIGINS = [
    "http://localhost",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://localhost",
    "capacitor://localhost",
    "ionic://localhost",
    "https://8berries-2-0.vercel.app",
]

EXTRA_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
]

CONFIG = {
        "supabase_url": SUPABASE_URL,
    "supabase_anon_key": SUPABASE_ANON_KEY,
    "provider": "gemini",
    "gemini_api_key": os.getenv("GEMINI_API_KEY", ""),
        # Image generation providers
"image_provider": os.getenv(
    "DEFAULT_IMAGE_PROVIDER",
    "gemini"
).lower(),

    "cloudflare_account_id": os.getenv(
        "CLOUDFLARE_ACCOUNT_ID",
        ""
    ),

    "cloudflare_api_token": os.getenv(
        "CLOUDFLARE_API_TOKEN",
        ""
    ),

    "cloudflare_image_model": os.getenv(
        "CLOUDFLARE_IMAGE_MODEL",
        "@cf/black-forest-labs/flux-1-schnell"
    ),

    "image_model": os.getenv(
        "GEMINI_IMAGE_MODEL",
        "gemini-3.1-flash-lite-image"
    ),
    "api_key": os.getenv("GEMINI_API_KEY", ""),
    "model": os.getenv(
        "GEMINI_MODEL",
        "gemini-3.5-flash-lite"
    ),
    "workspace": WORKSPACE,
    "origins": list(dict.fromkeys(
        DEFAULT_ORIGINS + EXTRA_ORIGINS
    )),
    "max_steps": int(os.getenv("MAX_TOOL_STEPS", "10")),
    "database_path": DATABASE_PATH,
    "scheduler_timezone": os.getenv(
        "SCHEDULER_TIMEZONE",
        "Asia/Kolkata"
    ),
    "scheduler_enabled": (
        not IS_VERCEL
        and os.getenv("SCHEDULER_ENABLED", "false").lower() == "true"
    )
}
