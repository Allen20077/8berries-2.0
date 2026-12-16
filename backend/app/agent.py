
import json
from google import genai
from google.genai import types
from .prompts import GENERAL_ASSISTANT_PROMPT as SYSTEM_PROMPT
from .workspace import Workspace

def get_tools(allow_write, allow_checks):
    declarations = [
        {
            "name": "list_files",
            "description": "List project files",
            "parameters": {
                "type": "OBJECT",
                "properties": {
                    "path": {"type": "STRING"}
                }
            }
        },
        {
            "name": "read_file",
            "description": "Read a project file",
            "parameters": {
                "type": "OBJECT",
                "properties": {
                    "path": {"type": "STRING"}
                },
                "required": ["path"]
            }
        }
    ]

    if allow_write:
        declarations.append({
            "name": "write_file",
            "description": "Create or update a project file",
            "parameters": {
                "type": "OBJECT",
                "properties": {
                    "path": {"type": "STRING"},
                    "content": {"type": "STRING"}
                },
                "required": ["path", "content"]
            }
        })

    if allow_checks:
        declarations.append({
            "name": "run_check",
            "description": "Run an approved project check",
            "parameters": {
                "type": "OBJECT",
                "properties": {
                    "check": {
                        "type": "STRING",
                        "enum": [
                            "python_tests",
                            "python_compile",
                            "npm_build",
                            "git_status"
                        ]
                    }
                },
                "required": ["check"]
            }
        })

    return [
        types.Tool(
            function_declarations=[
                types.FunctionDeclaration(**item)
                for item in declarations
            ]
        )
    ]


def normalize_messages(messages):
    conversation = []

    for message in messages:
        role = message.get("role", "user")
        content = message.get("content", "")

        if role == "assistant":
            role = "model"
        elif role != "user":
            continue

        if isinstance(content, str) and content.strip():
            conversation.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=content)]
                )
            )

    return conversation


async def execute_agent(
    config,
    messages,
    model,
    allow_write=False,
    allow_checks=False
):
    api_key = config.get("gemini_api_key")

    if not api_key:
        raise ValueError("Gemini API key is missing.")

    client = genai.Client(api_key=api_key)
    workspace = Workspace(config["workspace"])

    conversation = normalize_messages(messages)

    tools = get_tools(
        allow_write,
        allow_checks
    )

    actions = []

    try:
        for _ in range(config.get("max_steps", 10)):

            response = await client.aio.models.generate_content(
                model=model,
                contents=conversation,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    tools=tools,
                    temperature=0.6
                )
            )

            if not response.candidates:
                raise RuntimeError(
                    "Gemini returned no response candidates."
                )

            model_content = response.candidates[0].content

            if not model_content:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            conversation.append(model_content)

            function_calls = response.function_calls or []

            if not function_calls:
                return {
                    "reply": response.text or "",
                    "actions": actions
                }

            function_responses = []

            for call in function_calls:
                name = call.name
                args = dict(call.args or {})

                try:
                    if name == "list_files":
                        result = workspace.list_files(
                            args.get("path", ".")
                        )

                    elif name == "read_file":
                        result = workspace.read_file(
                            args["path"]
                        )

                    elif name == "write_file" and allow_write:
                        result = workspace.write_file(
                            args["path"],
                            args["content"]
                        )

                    elif name == "run_check" and allow_checks:
                        result = workspace.run_check(
                            args["check"]
                        )

                    else:
                        raise ValueError(
                            "Permission not enabled or tool unavailable."
                        )

                    actions.append({
                        "tool": name,
                        "status": "success"
                    })

                except Exception as error:
                    result = {
                        "error": str(error)
                    }

                    actions.append({
                        "tool": name,
                        "status": "error"
                    })

                function_responses.append(
                    types.Part.from_function_response(
                        name=name,
                        response={
                            "result": result
                        }
                    )
                )

            conversation.append(
                types.Content(
                    role="user",
                    parts=function_responses
                )
            )

        return {
            "reply": "Maximum agent steps reached.",
            "actions": actions
        }

    finally:
        await client.aio.aclose()

async def execute_agent_stream(
    config,
    messages,
    model,
    allow_write=False,
    allow_checks=False
):
    api_key = config.get("gemini_api_key")

    if not api_key:
        raise ValueError("Gemini API key is missing.")

    client = genai.Client(api_key=api_key)
    workspace = Workspace(config["workspace"])

    conversation = normalize_messages(messages)

    tools = get_tools(
        allow_write,
        allow_checks
    )

    actions = []

    try:
        for _ in range(config.get("max_steps", 10)):
            stream = await client.aio.models.generate_content_stream(
                model=model,
                contents=conversation,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    tools=tools,
                    temperature=0.6
                )
            )

            text_parts = []
            other_parts = []
            function_calls = {}

            async for chunk in stream:
                if not chunk.candidates:
                    continue

                chunk_content = chunk.candidates[0].content

                if not chunk_content:
                    continue

                for part in chunk_content.parts or []:
                    if part.function_call:
                        call = part.function_call
                        name = call.name

                        if not name:
                            continue

                        call_key = call.id or name

                        if call_key not in function_calls:
                            function_calls[call_key] = {
                                "name": name,
                                "args": {}
                            }

                        function_calls[call_key]["args"].update(
                            dict(call.args or {})
                        )

                    elif part.text:
                        text_parts.append(part.text)

                        yield {
                            "type": "token",
                            "text": part.text
                        }

                    else:
                        other_parts.append(part)

            # Reconstruct the complete model response.
            model_parts = [
                types.Part.from_text(text=text)
                for text in text_parts
            ]

            model_parts.extend(other_parts)

            for call in function_calls.values():
                model_parts.append(
                    types.Part.from_function_call(
                        name=call["name"],
                        args=call["args"]
                    )
                )

            if not model_parts:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            conversation.append(
                types.Content(
                    role="model",
                    parts=model_parts
                )
            )

            # No function calls: the assistant has finished.
            if not function_calls:
                yield {
                    "type": "done",
                    "actions": actions
                }
                return

            function_responses = []

            for call in function_calls.values():
                name = call["name"]
                args = call["args"]

                try:
                    if name == "list_files":
                        result = workspace.list_files(
                            args.get("path", ".")
                        )

                    elif name == "read_file":
                        result = workspace.read_file(
                            args["path"]
                        )

                    elif name == "write_file" and allow_write:
                        result = workspace.write_file(
                            args["path"],
                            args["content"]
                        )

                    elif name == "run_check" and allow_checks:
                        result = workspace.run_check(
                            args["check"]
                        )

                    else:
                        raise ValueError(
                            "Permission not enabled or tool unavailable."
                        )

                    actions.append({
                        "tool": name,
                        "status": "success"
                    })

                except Exception as error:
                    result = {
                        "error": str(error)
                    }

                    actions.append({
                        "tool": name,
                        "status": "error"
                    })

                function_responses.append(
                    types.Part.from_function_response(
                        name=name,
                        response={
                            "result": result
                        }
                    )
                )

            conversation.append(
                types.Content(
                    role="user",
                    parts=function_responses
                )
            )

        yield {
            "type": "token",
            "text": "\n\nMaximum agent steps reached."
        }

        yield {
            "type": "done",
            "actions": actions
        }

    finally:
        await client.aio.aclose()
