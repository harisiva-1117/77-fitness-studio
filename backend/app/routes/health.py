from fastapi import APIRouter

from app.utils.responses import ok

router = APIRouter(tags=['health'])


@router.get('/health')
def health_check():
    return ok({'status': 'healthy', 'service': 'harisiva77-gym-api'})
