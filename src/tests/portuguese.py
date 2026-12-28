"""The Portuguese version of a message, read from the translations file."""

from django.utils import translation
from django.utils.functional import Promise

PORTUGUESE = "pt-br"


def in_portuguese(message: str | Promise) -> str:
    """Return the message in Portuguese, refusing one that has no translation."""
    with translation.override("en"):
        english = str(message)
    with translation.override(PORTUGUESE):
        portuguese = str(message)
    assert portuguese != english, f"No Portuguese translation: {english}"
    return portuguese
