"""Emergent object-storage helper for SIYARAM TRANSPORT.

Wraps the object-storage HTTP API so the rest of the app can upload/download
files without knowing about the underlying details. Storage key is session
scoped and cached at module level.
"""
from __future__ import annotations

import logging
import os
from typing import Optional, Tuple

import requests

STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
_storage_key: Optional[str] = None
_logger = logging.getLogger(__name__)


class StorageError(RuntimeError):
    pass


def _emergent_key() -> str:
    key = os.environ.get("EMERGENT_LLM_KEY")
    if not key:
        raise StorageError("EMERGENT_LLM_KEY env var missing")
    return key


def init_storage() -> str:
    """Initialise a session storage key. Idempotent."""
    global _storage_key
    if _storage_key:
        return _storage_key
    resp = requests.post(
        f"{STORAGE_URL}/init",
        json={"emergent_key": _emergent_key()},
        timeout=30,
    )
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    return _storage_key


def _refresh_and_retry_put(path: str, data: bytes, content_type: str) -> dict:
    global _storage_key
    _storage_key = None
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data,
        timeout=120,
    )
    resp.raise_for_status()
    return resp.json()


def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload bytes at *path*. Returns dict with `path`, `size`, `etag`."""
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data,
        timeout=120,
    )
    if resp.status_code == 403:
        return _refresh_and_retry_put(path, data, content_type)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> Tuple[bytes, str]:
    """Fetch bytes stored at *path*. Returns (content, content_type)."""
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key},
        timeout=60,
    )
    if resp.status_code == 403:
        global _storage_key
        _storage_key = None
        key = init_storage()
        resp = requests.get(
            f"{STORAGE_URL}/objects/{path}",
            headers={"X-Storage-Key": key},
            timeout=60,
        )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


# --- MIME helpers -------------------------------------------------
IMAGE_MIME = {"image/jpeg", "image/png", "image/webp"}
IMAGE_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def is_allowed_image(content_type: str, size: int) -> bool:
    return content_type in IMAGE_MIME and 0 < size <= MAX_IMAGE_BYTES


def ext_from_filename(filename: str) -> str:
    if "." in filename:
        ext = filename.rsplit(".", 1)[-1].lower()
        return ext if ext in IMAGE_EXTENSIONS else "bin"
    return "bin"
