"""Tests for the language the API answers in."""

import ast
import gettext
from pathlib import Path

import pytest
from django.conf import settings
from django.test import Client
from django.utils import translation
from django.utils.functional import Promise
from knox.models import AuthToken

from config.error_handlers import (
    BAD_REQUEST_MESSAGE,
    NOT_FOUND_MESSAGE,
    PERMISSION_DENIED_MESSAGE,
    SERVER_ERROR_MESSAGE,
)
from medications.models import DUPLICATE_MEDICATION_MESSAGE
from telegram.views import BOT_NOT_CONFIGURED_MESSAGE, LINK_NOT_FOUND_MESSAGE
from tests.portuguese import in_portuguese
from users.models import User
from users.serializers import (
    DUPLICATE_EMAIL_MESSAGE,
    INVALID_CREDENTIALS_MESSAGE,
    WRONG_PASSWORD_MESSAGE,
)

IN_PORTUGUESE = {"Accept-Language": "pt-BR"}
UNKNOWN_CREDENTIALS = {"email": "nobody@example.com", "password": "Blue-Kettle-42"}
SIGN_UP = {
    "email": "kettlebell@example.com",
    "name": "Ana Ribeiro",
    "password": "Blue-Kettle-42",
}


@pytest.fixture
def portuguese_token_header() -> dict[str, str]:
    """The headers of a request in Portuguese made by an account."""
    account = User.objects.create_user(**SIGN_UP)
    _, token = AuthToken.objects.create(user=account)
    return {**IN_PORTUGUESE, "Authorization": f"Token {token}"}


def translations_in(file: Path) -> dict[str, str]:
    """Read each text of a translations file with its translation."""
    translations = {}
    for entry in file.read_text(encoding="utf-8").split("\n\n"):
        texts = {"msgid": "", "msgstr": ""}
        current = ""
        for line in entry.splitlines():
            keyword, _, rest = line.partition(" ")
            if keyword in texts:
                current, line = keyword, rest
            if current and line.startswith('"'):
                texts[current] += ast.literal_eval(line)
        if texts["msgid"] and texts["msgstr"]:
            translations[texts["msgid"]] = texts["msgstr"]
    return translations


@pytest.mark.django_db
@pytest.mark.parametrize("language", ["pt-BR", "pt", "pt-PT"])
def test_request_in_portuguese_is_answered_in_portuguese(
    client: Client, language: str
) -> None:
    """Portuguese of any country gets the message in Brazilian Portuguese."""
    response = client.post(
        "/api/auth/login/", UNKNOWN_CREDENTIALS, headers={"Accept-Language": language}
    )

    assert response.status_code == 400
    assert response.json() == {
        "non_field_errors": [in_portuguese(INVALID_CREDENTIALS_MESSAGE)]
    }


@pytest.mark.django_db
@pytest.mark.parametrize(
    "headers",
    [
        pytest.param({}, id="no language"),
        pytest.param({"Accept-Language": "es"}, id="Spanish"),
        pytest.param({"Accept-Language": "en"}, id="English"),
    ],
)
def test_request_in_any_other_language_is_answered_in_english(
    client: Client, headers: dict[str, str]
) -> None:
    """A request with no language, or with one the API does not have, gets English."""
    with translation.override("en"):
        in_english = str(INVALID_CREDENTIALS_MESSAGE)

    response = client.post("/api/auth/login/", UNKNOWN_CREDENTIALS, headers=headers)

    assert response.status_code == 400
    assert response.json() == {"non_field_errors": [in_english]}


@pytest.mark.parametrize(
    "message",
    [
        pytest.param(BAD_REQUEST_MESSAGE, id="bad request"),
        pytest.param(PERMISSION_DENIED_MESSAGE, id="permission denied"),
        pytest.param(NOT_FOUND_MESSAGE, id="not found"),
        pytest.param(SERVER_ERROR_MESSAGE, id="server error"),
        pytest.param(DUPLICATE_EMAIL_MESSAGE, id="duplicate email"),
        pytest.param(INVALID_CREDENTIALS_MESSAGE, id="invalid credentials"),
        pytest.param(WRONG_PASSWORD_MESSAGE, id="wrong password"),
        pytest.param(DUPLICATE_MEDICATION_MESSAGE, id="duplicate medication"),
        pytest.param(LINK_NOT_FOUND_MESSAGE, id="no Telegram link"),
        pytest.param(BOT_NOT_CONFIGURED_MESSAGE, id="bot not configured"),
    ],
)
def test_message_of_the_project_has_a_portuguese_translation(
    message: str | Promise,
) -> None:
    """Every message the project defines is written in Portuguese too."""
    assert in_portuguese(message)


def test_error_outside_the_api_views_is_answered_in_portuguese(client: Client) -> None:
    """A path that matches no route answers in the language of the request."""
    response = client.get("/api/medications//", headers=IN_PORTUGUESE)

    assert response.status_code == 404
    assert response.json() == {"detail": in_portuguese(NOT_FOUND_MESSAGE)}


@pytest.mark.django_db
@pytest.mark.parametrize(
    ("changed", "errors"),
    [
        pytest.param(
            {"password": "Kett-7"},
            {
                "password": [
                    (
                        "Esta senha é muito curta. "
                        "Ela precisa conter pelo menos 8 caracteres."
                    )
                ]
            },
            id="translation that comes with Django",
        ),
        pytest.param(
            {"name": "   "},
            {"name": ["Este campo não pode ficar em branco."]},
            id="blank name",
        ),
        pytest.param(
            {"password": "anaribeiro1"},
            {"password": ["A senha é muito parecida com o campo nome."]},
            id="password similar to the name",
        ),
        pytest.param(
            {"password": "kettlebell99"},
            {"password": ["A senha é muito parecida com o campo email."]},
            id="password similar to the email",
        ),
    ],
)
def test_refused_sign_up_explains_the_error_in_portuguese(
    client: Client, changed: dict[str, str], errors: dict[str, list[str]]
) -> None:
    """The errors Django and the library write are in Portuguese as well."""
    response = client.post("/api/users/", {**SIGN_UP, **changed}, headers=IN_PORTUGUESE)

    assert response.status_code == 400
    assert response.json() == errors


@pytest.mark.django_db
def test_concentration_below_the_minimum_is_explained_in_portuguese(
    client: Client, portuguese_token_header: dict[str, str]
) -> None:
    """A concentration of zero gets the project's own Portuguese text."""
    response = client.post(
        "/api/medications/",
        {"name": "Dipirona", "concentration_value": "0"},
        headers=portuguese_token_header,
    )

    assert response.status_code == 400
    assert response.json() == {
        "concentration_value": ["O valor precisa ser maior ou igual a 0.001."]
    }


@pytest.mark.django_db
def test_missing_medication_is_explained_in_portuguese(
    client: Client, portuguese_token_header: dict[str, str]
) -> None:
    """A medication that is not found gets the text with no model name in it."""
    response = client.get("/api/medications/1/", headers=portuguese_token_header)

    assert response.status_code == 404
    assert response.json() == {"detail": "Este registro não foi encontrado."}


def test_api_schema_stays_in_english(client: Client) -> None:
    """The documentation is the same for a browser in Portuguese."""
    path = "/api/schema/?format=json"

    in_portuguese_browser = client.get(path, headers=IN_PORTUGUESE)

    assert in_portuguese_browser.status_code == 200
    assert in_portuguese_browser.json() == client.get(path).json()


def test_api_schema_ignores_a_language_in_the_address(client: Client) -> None:
    """The documentation is the same when its address asks for Portuguese."""
    path = "/api/schema/?format=json"

    with_language = client.get(f"{path}&lang=pt-br")

    assert with_language.status_code == 200
    assert with_language.json() == client.get(path).json()


def test_compiled_translations_match_the_translations_file() -> None:
    """A text changed in the translations file was compiled as well."""
    folder = settings.LOCALE_PATHS[0] / "pt_BR" / "LC_MESSAGES"
    translations = translations_in(folder / "django.po")
    with (folder / "django.mo").open("rb") as compiled_file:
        compiled = gettext.GNUTranslations(compiled_file)

    assert translations
    assert {text: compiled.gettext(text) for text in translations} == translations
