from pathlib import Path
import subprocess


class Workspace:

    def __init__(self, root):
        self.root = Path(root).resolve()
        self.root.mkdir(parents=True, exist_ok=True)

    def resolve(self, path="."):
        target = (self.root / path).resolve()

        try:
            target.relative_to(self.root)
        except ValueError:
            raise ValueError("Access outside workspace blocked")

        blocked = {
            ".git",
            ".venv",
            "node_modules",
            "__pycache__"
        }

        if any(part in blocked for part in target.parts):
            raise ValueError("Access to restricted directory blocked")

        return target

    def list_files(self, path="."):
        folder = self.resolve(path)

        if not folder.is_dir():
            raise ValueError("Directory not found")

        results = []

        for item in sorted(folder.iterdir()):
            if item.name in {
                ".git", ".venv", "node_modules",
                "__pycache__", "dist"
            }:
                continue

            if item.name.lower().startswith(".env"):
                continue

            results.append({
                "name": item.name,
                "path": item.relative_to(
                    self.root
                ).as_posix(),
                "type": (
                    "directory" if item.is_dir()
                    else "file"
                )
            })

            if len(results) >= 250:
                break

        return results

    def read_file(self, path):
        target = self.resolve(path)

        if (
            target.name.lower().startswith(".env")
            or not target.is_file()
        ):
            raise ValueError("File unavailable")

        if target.stat().st_size > 1_000_000:
            raise ValueError("File too large")

        return target.read_text(
            encoding="utf-8"
        )[:40000]

    def write_file(self, path, content):
        target = self.resolve(path)

        if target.name.lower().startswith(".env"):
            raise ValueError("Writing secret files blocked")

        if target.suffix.lower() in {
            ".exe", ".dll", ".bat", ".cmd",
            ".ps1", ".msi"
        }:
            raise ValueError("Executable files blocked")

        if len(content) > 250_000:
            raise ValueError("File too large")

        target.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        target.write_text(
            content,
            encoding="utf-8"
        )

        return {
            "status": "written",
            "path": str(path)
        }

    def run_check(self, check):

        commands = {
            "python_tests": ["python", "-m", "pytest"],
            "python_compile": [
                "python", "-m", "compileall", "."
            ],
            "npm_build": ["npm", "run", "build"],
            "git_status": ["git", "status", "--short"]
        }

        if check not in commands:
            raise ValueError("Check not allowed")

        result = subprocess.run(
            commands[check],
            cwd=self.root,
            shell=False,
            capture_output=True,
            text=True,
            timeout=120
        )

        return {
            "returncode": result.returncode,
            "stdout": result.stdout[-12000:],
            "stderr": result.stderr[-12000:]
        }
    