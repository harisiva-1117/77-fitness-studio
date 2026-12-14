import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routes import (
    admin,
    admin_content,
    contact,
    enquiries,
    health,
    memberships,
    programs,
    testimonials,
    trainers,
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s: %(message)s')
logger = logging.getLogger('harisiva77-gym')

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version='1.0.0',
    description='HARISIVA77 GYM public website API and admin API.',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type'],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Return a readable validation error instead of FastAPI's raw list payload."""
    first = exc.errors()[0] if exc.errors() else {}
    field = '.'.join(str(part) for part in first.get('loc', []) if part != 'body')
    detail = f"{field}: {first.get('msg', 'Invalid input')}" if field else first.get('msg', 'Invalid input')
    return JSONResponse(
        status_code=422,
        content={'success': False, 'message': 'Validation failed.', 'detail': detail},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Consistent error envelope; never leaks stack traces or credentials."""
    logger.exception('Unhandled error on %s %s', request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={'success': False, 'message': 'Internal server error.', 'detail': None},
    )


@app.middleware('http')
async def log_requests(request: Request, call_next):
    response = await call_next(request)
    logger.info('%s %s -> %s', request.method, request.url.path, response.status_code)
    return response


app.include_router(health.router, prefix='/api')
app.include_router(contact.router, prefix='/api')
app.include_router(memberships.router, prefix='/api')
app.include_router(enquiries.router, prefix='/api')
app.include_router(programs.router, prefix='/api')
app.include_router(trainers.router, prefix='/api')
app.include_router(testimonials.router, prefix='/api')
app.include_router(admin.router, prefix='/api')
app.include_router(admin_content.router, prefix='/api')
