
import json
import logging
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.date import DateTrigger
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger

from .database import (
    get_task,
    list_tasks,
    update_task,
    start_task_run,
    finish_task_run
)
from .agent import execute_agent

logger = logging.getLogger("8berries.scheduler")

scheduler = None
_app_config = None

WEEKDAYS = [
    "mon", "tue", "wed", "thu", "fri", "sat", "sun"
]


def get_timezone():
    return ZoneInfo(_app_config["scheduler_timezone"])


def parse_weekdays(value):
    if isinstance(value, str):
        return json.loads(value or "[]")
    return value or []


def build_trigger(task):
    timezone_value = get_timezone()
    schedule_type = task["schedule_type"]

    if schedule_type == "once":
        run_at = datetime.fromisoformat(task["run_at"])

        return DateTrigger(
            run_date=run_at,
            timezone=timezone_value
        )

    if schedule_type == "daily":
        hour, minute = map(
            int,
            task["time_of_day"].split(":")
        )

        return CronTrigger(
            hour=hour,
            minute=minute,
            timezone=timezone_value
        )

    if schedule_type == "weekly":
        hour, minute = map(
            int,
            task["time_of_day"].split(":")
        )

        weekdays = parse_weekdays(task["weekdays"])

        day_names = ",".join(
            WEEKDAYS[day] for day in weekdays
        )

        return CronTrigger(
            day_of_week=day_names,
            hour=hour,
            minute=minute,
            timezone=timezone_value
        )

    if schedule_type == "interval":
        return IntervalTrigger(
            minutes=task["interval_minutes"],
            timezone=timezone_value
        )

    raise ValueError("Unsupported schedule type")


async def execute_scheduled_task(task_id):
    database_path = _app_config["database_path"]
    task = get_task(database_path, task_id)

    if not task or task["status"] != "active":
        return

    run_id = start_task_run(database_path, task_id)

    try:
        if not _app_config.get("gemini_api_key"):
            raise RuntimeError("Gemini API key is not configured.")

        result = await execute_agent(
            _app_config,
            [
                {
                    "role": "user",
                    "content": task["instruction"]
                }
            ],
            task["model"],
            bool(task["allow_file_changes"]),
            bool(task["allow_checks"])
        )

        result_text = (
            result.get("reply", str(result))
            if isinstance(result, dict)
            else str(result)
        )

        finish_task_run(
            database_path,
            run_id,
            "success",
            result=result_text
        )

        logger.info("Scheduled task %s completed", task_id)

    except Exception as exc:
        logger.exception("Scheduled task %s failed", task_id)

        finish_task_run(
            database_path,
            run_id,
            "failed",
            error=str(exc)
        )

    finally:
        # One-time jobs are completed after their execution attempt.
        if task["schedule_type"] == "once":
            update_task(
                database_path,
                task_id,
                {
                    "status": "completed",
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            )


def register_task(task):
    global scheduler

    if scheduler is None:
        raise RuntimeError("Scheduler is not initialized.")

    if task["status"] != "active":
        return

    trigger = build_trigger(task)

    scheduler.add_job(
        execute_scheduled_task,
        trigger=trigger,
        args=[task["id"]],
        id=task["id"],
        replace_existing=True,
        max_instances=1,
        coalesce=True,
        misfire_grace_time=60
    )

    job = scheduler.get_job(task["id"])

    if job and job.next_run_time:
        update_task(
            _app_config["database_path"],
            task["id"],
            {
                "next_run_at": job.next_run_time.isoformat()
            }
        )


def initialize_scheduler(config):
    global scheduler, _app_config

    _app_config = config

    if scheduler is not None:
        return

    scheduler = AsyncIOScheduler(
        timezone=get_timezone()
    )

    scheduler.start()

    database_path = config["database_path"]

    for task in list_tasks(database_path):
        if task["status"] != "active":
            continue

        if task["schedule_type"] == "once":
            run_at = datetime.fromisoformat(task["run_at"])

            if run_at <= datetime.now(run_at.tzinfo):
                update_task(
                    database_path,
                    task["id"],
                    {
                        "status": "completed",
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }
                )
                continue

        try:
            register_task(task)
        except Exception:
            logger.exception(
                "Could not restore scheduled task %s",
                task["id"]
            )


def shutdown_scheduler():
    global scheduler

    if scheduler is not None:
        scheduler.shutdown(wait=False)
        scheduler = None


def add_scheduled_task(task):
    register_task(task)


def pause_scheduled_task(task_id):
    if scheduler and scheduler.get_job(task_id):
        scheduler.remove_job(task_id)


def resume_scheduled_task(task):
    register_task(task)


def remove_scheduled_task(task_id):
    if scheduler and scheduler.get_job(task_id):
        scheduler.remove_job(task_id)


def scheduler_status():
    return {
        "running": bool(scheduler and scheduler.running),
        "timezone": _app_config["scheduler_timezone"]
        if _app_config else None
    }
