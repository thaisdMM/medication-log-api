"""Fixtures used by every test of the project."""

from collections.abc import Iterator

import pytest
from django.conf import settings
from django.utils import translation


@pytest.fixture(autouse=True)
def default_language() -> Iterator[None]:
    """Every test starts in the default language, whatever the one before asked for."""
    with translation.override(settings.LANGUAGE_CODE):
        yield
