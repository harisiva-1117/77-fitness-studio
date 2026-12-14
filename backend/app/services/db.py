from typing import Any

from fastapi import HTTPException


def _exec(query):
    try:
        res = query.execute()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f'Database operation failed: {exc.__class__.__name__}') from exc
    err = getattr(res, 'error', None)
    if err:
        raise HTTPException(status_code=500, detail='Database operation failed.')
    return res


def list_rows(client, table: str, *, select: str = '*', filters: dict[str, Any] | None = None, order: str | None = None, desc: bool = True, limit: int | None = None):
    q = client.table(table).select(select)
    for k, v in (filters or {}).items():
        q = q.eq(k, v)
    if order:
        q = q.order(order, desc=desc)
    if limit:
        q = q.limit(limit)
    res = _exec(q)
    return res.data or []


def get_row(client, table: str, row_id: str, select: str = '*'):
    res = _exec(client.table(table).select(select).eq('id', row_id).limit(1))
    rows = res.data or []
    if not rows:
        raise HTTPException(status_code=404, detail='Resource not found.')
    return rows[0]


def insert_row(client, table: str, payload: dict[str, Any]):
    res = _exec(client.table(table).insert(payload).select('*'))
    rows = res.data or []
    return rows[0] if rows else payload


def update_row(client, table: str, row_id: str, payload: dict[str, Any]):
    res = _exec(client.table(table).update(payload).eq('id', row_id).select('*'))
    rows = res.data or []
    if not rows:
        raise HTTPException(status_code=404, detail='Resource not found.')
    return rows[0]


def delete_row(client, table: str, row_id: str):
    # ensure exists
    get_row(client, table, row_id, select='id')
    _exec(client.table(table).delete().eq('id', row_id))
    return {'id': row_id}
