"""Tests for the language the bot replies in."""

from typing import Any

import pytest
from django.test import Client
from django.utils.functional import Promise

from medications.models import Medication, MedicationForm
from telegram.bot import (
    EMPTY_LIST_REPLY,
    FORM_NAMES,
    HELP_REPLY,
    HOME_PAGE,
    INVALID_LINK_REPLY,
    LINKED_REPLY,
    LIST_CUT_LINE,
    LIST_TITLE,
    MESSAGE_LIMIT,
    NOT_LINKED_REPLY,
    OTHER_UNIT,
)
from telegram.models import TelegramLink
from telegram.tests.updates import (
    CHAT_ID,
    message_update,
    reply_to,
    send,
    sender_using,
)
from tests.portuguese import in_portuguese
from users.models import User

FORMS_WITH_A_NAME_TO_TRANSLATE = [
    form for form in MedicationForm if form != MedicationForm.ML
]


def update_in_portuguese(text: str) -> dict[str, Any]:
    """Build a message from a person who uses Telegram in Portuguese."""
    return message_update(text, sender=sender_using("pt-br"))


@pytest.mark.django_db
@pytest.mark.parametrize("language", ["pt-br", "pt", "pt-PT"])
def test_person_with_telegram_in_portuguese_is_answered_in_portuguese(
    client: Client, secret_header: dict[str, str], language: str
) -> None:
    """Portuguese of any country gets the reply in Brazilian Portuguese."""
    update = message_update("/help", sender=sender_using(language))

    response = send(client, secret_header, update)

    assert response.json() == reply_to(CHAT_ID, in_portuguese(NOT_LINKED_REPLY))


@pytest.mark.django_db
@pytest.mark.parametrize(
    "sender",
    [
        pytest.param(None, id="no sender"),
        pytest.param("Ana", id="sender that is not an object"),
        pytest.param({"id": CHAT_ID}, id="no language"),
        pytest.param(sender_using("en"), id="English"),
        pytest.param(sender_using("es"), id="Spanish"),
        pytest.param(sender_using(""), id="empty language"),
        pytest.param(sender_using(7), id="language that is a number"),
        pytest.param(sender_using(["pt-br"]), id="language that is a list"),
    ],
)
def test_person_with_any_other_language_is_answered_in_english(
    client: Client, secret_header: dict[str, str], sender: Any
) -> None:
    """With no usable language, or one the bot does not have, the reply is English."""
    response = send(client, secret_header, message_update("/help", sender=sender))

    assert response.status_code == 200
    assert response.json() == reply_to(CHAT_ID, NOT_LINKED_REPLY)


@pytest.mark.django_db
@pytest.mark.parametrize(
    ("text", "reply"),
    [
        pytest.param("/help", HELP_REPLY, id="help"),
        pytest.param("/list", EMPTY_LIST_REPLY, id="empty list"),
        pytest.param("/start never-issued", INVALID_LINK_REPLY, id="link not valid"),
    ],
)
def test_linked_chat_is_answered_in_portuguese(
    client: Client,
    secret_header: dict[str, str],
    account_link: TelegramLink,
    text: str,
    reply: Promise,
) -> None:
    """Each fixed reply reaches a linked chat in Portuguese."""
    response = send(client, secret_header, update_in_portuguese(text))

    assert response.json() == reply_to(CHAT_ID, in_portuguese(reply))


@pytest.mark.django_db
def test_chat_that_links_an_account_is_answered_in_portuguese(
    client: Client, secret_header: dict[str, str], link_code: str
) -> None:
    """The reply that confirms the link is in Portuguese."""
    response = send(client, secret_header, update_in_portuguese(f"/start {link_code}"))

    assert response.json() == reply_to(CHAT_ID, in_portuguese(LINKED_REPLY))


@pytest.mark.django_db
def test_list_in_portuguese_translates_everything_but_the_name(
    client: Client,
    secret_header: dict[str, str],
    account: User,
    account_link: TelegramLink,
) -> None:
    """The title, the unit and the form are in Portuguese; the name is as typed."""
    Medication.objects.create(
        owner=account,
        name="tablet",
        concentration_value="10",
        concentration_unit="other",
        form="tablet",
    )

    response = send(client, secret_header, update_in_portuguese("/list"))

    unit = in_portuguese(OTHER_UNIT)
    form = in_portuguese(FORM_NAMES[MedicationForm.TABLET])
    assert response.json()["text"] == (
        f"{in_portuguese(LIST_TITLE)}\n- tablet · 10 {unit} · {form}"
    )


@pytest.mark.parametrize("form", FORMS_WITH_A_NAME_TO_TRANSLATE)
def test_form_has_a_portuguese_name(form: MedicationForm) -> None:
    """Every form a medication can have is named in Portuguese."""
    assert in_portuguese(FORM_NAMES[form])


@pytest.mark.django_db
def test_long_list_in_portuguese_is_cut_to_the_message_limit(
    client: Client,
    secret_header: dict[str, str],
    account: User,
    account_link: TelegramLink,
) -> None:
    """A cut list fits one message and counts the rest in Portuguese."""
    for letter in "abcdefghijklmnopqrst":
        Medication.objects.create(owner=account, name=letter * 250)

    response = send(client, secret_header, update_in_portuguese("/list"))

    title, *lines, cut_line = response.json()["text"].split("\n")
    assert len(response.json()["text"]) <= MESSAGE_LIMIT
    assert title == in_portuguese(LIST_TITLE)
    assert cut_line == in_portuguese(LIST_CUT_LINE).format(
        count=20 - len(lines), home_page=HOME_PAGE
    )
