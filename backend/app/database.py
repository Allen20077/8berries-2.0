
import sqlite3
import json
from datetime import datetime, timezone


from contextlib import contextmanager


@contextmanager
def get_connection(database_path):
    connection = sqlite3.connect(str(database_path))
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")

    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database(database_path):
    with get_connection(database_path) as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS scheduled_tasks (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                instruction TEXT NOT NULL,
                model TEXT NOT NULL,
                schedule_type TEXT NOT NULL,
                run_at TEXT,
                time_of_day TEXT,
                weekdays TEXT,
                interval_minutes INTEGER,
                allow_file_changes INTEGER NOT NULL DEFAULT 0,
                allow_checks INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'active',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                last_run_at TEXT,
                next_run_at TEXT
            )
        """)
        # User accounts
        connection.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # Persistent conversations for registered users
        connection.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                title TEXT NOT NULL,
                chat_data TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY(user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_conversations_user_id
            ON conversations(user_id)
        """)
        connection.execute("""
            CREATE TABLE IF NOT EXISTS task_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id TEXT NOT NULL,
                started_at TEXT NOT NULL,
                finished_at TEXT,
                status TEXT NOT NULL,
                result TEXT,
                error TEXT,
                FOREIGN KEY(task_id)
                    REFERENCES scheduled_tasks(id)
                    ON DELETE CASCADE
            )
        """)

        connection.commit()


def create_task(database_path, task):
    with get_connection(database_path) as connection:
        connection.execute("""
            INSERT INTO scheduled_tasks (
                id, name, instruction, model, schedule_type,
                run_at, time_of_day, weekdays, interval_minutes,
                allow_file_changes, allow_checks, status,
                created_at, updated_at, next_run_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            task["id"],
            task["name"],
            task["instruction"],
            task["model"],
            task["schedule_type"],
            task.get("run_at"),
            task.get("time_of_day"),
            json.dumps(task.get("weekdays", [])),
            task.get("interval_minutes"),
            int(task.get("allow_file_changes", False)),
            int(task.get("allow_checks", False)),
            "active",
            task["created_at"],
            task["created_at"],
            task.get("next_run_at")
        ))
        connection.commit()


def get_task(database_path, task_id):
    with get_connection(database_path) as connection:
        row = connection.execute(
            "SELECT * FROM scheduled_tasks WHERE id = ?",
            (task_id,)
        ).fetchone()

        return dict(row) if row else None


def list_tasks(database_path):
    with get_connection(database_path) as connection:
        rows = connection.execute("""
            SELECT * FROM scheduled_tasks
            ORDER BY created_at DESC
        """).fetchall()

        return [dict(row) for row in rows]


def update_task(database_path, task_id, values):
    allowed = {
        "name",
        "instruction",
        "model",
        "schedule_type",
        "run_at",
        "time_of_day",
        "weekdays",
        "interval_minutes",
        "allow_file_changes",
        "allow_checks",
        "status",
        "updated_at",
        "next_run_at"
    }

    updates = {
        key: value
        for key, value in values.items()
        if key in allowed
    }

    if not updates:
        return

    if "weekdays" in updates:
        updates["weekdays"] = json.dumps(updates["weekdays"])

    if "allow_file_changes" in updates:
        updates["allow_file_changes"] = int(
            updates["allow_file_changes"]
        )

    if "allow_checks" in updates:
        updates["allow_checks"] = int(
            updates["allow_checks"]
        )

    assignments = ", ".join(
        f"{key} = ?" for key in updates
    )

    parameters = list(updates.values()) + [task_id]

    with get_connection(database_path) as connection:
        connection.execute(
            f"UPDATE scheduled_tasks SET {assignments} WHERE id = ?",
            parameters
        )
        connection.commit()


def delete_task(database_path, task_id):
    with get_connection(database_path) as connection:
        connection.execute(
            "DELETE FROM scheduled_tasks WHERE id = ?",
            (task_id,)
        )
        connection.commit()


def start_task_run(database_path, task_id):
    started_at = datetime.now(timezone.utc).isoformat()

    with get_connection(database_path) as connection:
        cursor = connection.execute("""
            INSERT INTO task_runs (
                task_id, started_at, status
            )
            VALUES (?, ?, 'running')
        """, (task_id, started_at))

        connection.execute("""
            UPDATE scheduled_tasks
            SET last_run_at = ?, updated_at = ?
            WHERE id = ?
        """, (started_at, started_at, task_id))

        connection.commit()
        return cursor.lastrowid


def finish_task_run(
    database_path,
    run_id,
    status,
    result=None,
    error=None
):
    finished_at = datetime.now(timezone.utc).isoformat()

    with get_connection(database_path) as connection:
        connection.execute("""
            UPDATE task_runs
            SET finished_at = ?, status = ?, result = ?, error = ?
            WHERE id = ?
        """, (
            finished_at,
            status,
            result,
            error,
            run_id
        ))
        connection.commit()


def list_task_runs(database_path, task_id, limit=50):
    with get_connection(database_path) as connection:
        rows = connection.execute("""
            SELECT * FROM task_runs
            WHERE task_id = ?
            ORDER BY id DESC
            LIMIT ?
        """, (task_id, limit)).fetchall()

        return [dict(row) for row in rows]
def create_conversation(database_path, conversation):
    with get_connection(database_path) as connection:
        connection.execute("""
            INSERT INTO conversations (
                id, user_id, title, chat_data,
                created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            conversation["id"],
            conversation["user_id"],
            conversation.get("title", "New Chat"),
            json.dumps(conversation["chat_data"]),
            conversation["created_at"],
            conversation["updated_at"]
        ))


def list_conversations(database_path, user_id):
    with get_connection(database_path) as connection:
        rows = connection.execute("""
            SELECT * FROM conversations
            WHERE user_id = ?
            ORDER BY updated_at DESC
        """, (user_id,)).fetchall()

        results = []

        for row in rows:
            item = dict(row)
            item["chat_data"] = json.loads(item["chat_data"])
            results.append(item)

        return results


def update_conversation(database_path, user_id, conversation_id, values):
    with get_connection(database_path) as connection:
        connection.execute("""
            UPDATE conversations
            SET title = ?, chat_data = ?, updated_at = ?
            WHERE id = ? AND user_id = ?
        """, (
            values.get("title", "New Chat"),
            json.dumps(values["chat_data"]),
            values["updated_at"],
            conversation_id,
            user_id
        ))


def delete_conversation(database_path, user_id, conversation_id):
    with get_connection(database_path) as connection:
        connection.execute("""
            DELETE FROM conversations
            WHERE id = ? AND user_id = ?
        """, (conversation_id, user_id))