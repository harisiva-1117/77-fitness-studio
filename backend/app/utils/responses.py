from typing import Any

from fastapi.responses import JSONResponse


def ok(data: Any = None, message: str = 'OK', status_code: int = 200) -> dict:
    return {'success': True, 'message': message, 'data': data}


def fail(message: str, detail: Any = None, status_code: int = 400) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={'success': False, 'message': message, 'detail': detail},
    )
