"""Vercel and local entrypoint. The ASGI app lives in app.main."""

from app.main import app

__all__ = ["app"]
