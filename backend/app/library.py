
from pathlib import Path

from .workspace import Workspace


MAX_LIBRARY_ITEMS = 500
MAX_PREVIEW_SIZE = 1_000_000

BLOCKED_NAMES = {
    ".git",
    ".venv",
    "node_modules",
    "__pycache__",
    "dist",
    ".next",
    ".cache"
}

TEXT_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".css", ".json", ".md", ".txt",
    ".yml", ".yaml", ".toml", ".sql", ".sh",
    ".xml", ".csv", ".log", ".env.example"
}


class Library:
    def __init__(self, root):
        self.workspace = Workspace(root)
        self.root = self.workspace.root

    def list_resources(self, folder="."):
        target = self.workspace.resolve(folder)

        if not target.is_dir():
            raise ValueError("Folder not found")

        resources = []

        for item in target.rglob("*"):
            if len(resources) >= MAX_LIBRARY_ITEMS:
                break

            relative = item.relative_to(self.root)

            if any(part in BLOCKED_NAMES for part in relative.parts):
                continue

            if any(part.startswith(".") for part in relative.parts):
                continue

            if item.name.lower().startswith(".env"):
                continue

            try:
                safe_path = self.workspace.resolve(
                    relative.as_posix()
                )
            except ValueError:
                continue

            if safe_path.is_symlink():
                continue

            if safe_path.is_dir():
                continue

            if not safe_path.is_file():
                continue

            try:
                stat = safe_path.stat()
            except OSError:
                continue

            resources.append({
                "name": safe_path.name,
                "path": relative.as_posix(),
                "extension": safe_path.suffix.lower(),
                "size": stat.st_size,
                "modified_at": stat.st_mtime,
                "previewable": (
                    safe_path.suffix.lower() in TEXT_EXTENSIONS
                    and stat.st_size <= MAX_PREVIEW_SIZE
                )
            })

        resources.sort(
            key=lambda item: item["modified_at"],
            reverse=True
        )

        return {
            "resources": resources,
            "count": len(resources),
            "workspace": str(self.root)
        }

    def read_resource(self, path):
        target = self.workspace.resolve(path)

        if target.name.lower().startswith(".env"):
            raise ValueError("Secret files cannot be previewed")

        if not target.is_file():
            raise ValueError("File not found")

        if target.suffix.lower() not in TEXT_EXTENSIONS:
            raise ValueError("Preview is not supported for this file type")

        if target.stat().st_size > MAX_PREVIEW_SIZE:
            raise ValueError("File is too large to preview")

        return {
            "name": target.name,
            "path": target.relative_to(self.root).as_posix(),
            "content": target.read_text(
                encoding="utf-8",
                errors="replace"
            )
        }

    def get_download_path(self, path):
        target = self.workspace.resolve(path)

        if target.name.lower().startswith(".env"):
            raise ValueError("Secret files cannot be downloaded")

        if not target.is_file():
            raise ValueError("File not found")

        return target
