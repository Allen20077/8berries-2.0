
from dbm import error

from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone
from uuid import uuid4

from .auth import get_current_user
from .database import (
    create_conversation,
    list_conversations,
    update_conversation,
    delete_conversation,
)
from .config import CONFIG
from .schemas import (
    ConversationCreate,
    ConversationUpdate,
)

router = APIRouter(prefix="/api/chats", tags=["Chat History"])


def current_time():
    return datetime.now(timezone.utc).isoformat()


@router.get("")
def get_chats(user=Depends(get_current_user)):
    return list_conversations(
        CONFIG["database_path"],
        user["id"]
    )


@router.post("")
def save_chat(
    chat: ConversationCreate,
    user=Depends(get_current_user)
):
    now = current_time()

    conversation = {
        "id": chat.id or str(uuid4()),
        "user_id": user["id"],
        "title": chat.title,
        "chat_data": chat.chat_data,
        "created_at": now,
        "updated_at": now,
    }

    try:
        create_conversation(
            CONFIG["database_path"],
            conversation
        )
    except Exception as error:
        print(f"Chat creation error: {error}")
        raise HTTPException(
            status_code=500,
            detail="Could not create conversation."
        )

    return conversation


@router.put("/{conversation_id}")
def edit_chat(
    conversation_id: str,
    chat: ConversationUpdate,
    user=Depends(get_current_user)
):
    existing = list_conversations(
        CONFIG["database_path"],
        user["id"]
    )

    if not any(item["id"] == conversation_id for item in existing):
        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    update_conversation(
        CONFIG["database_path"],
        user["id"],
        conversation_id,
        {
            "title": chat.title,
            "chat_data": chat.chat_data,
            "updated_at": current_time(),
        }
    )

    return {"message": "Conversation updated."}


@router.delete("/{conversation_id}")
def remove_chat(
    conversation_id: str,
    user=Depends(get_current_user)
):
    existing = list_conversations(
        CONFIG["database_path"],
        user["id"]
    )

    if not any(item["id"] == conversation_id for item in existing):
        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    delete_conversation(
        CONFIG["database_path"],
        user["id"],
        conversation_id
    )

    return {"message": "Conversation deleted."}
