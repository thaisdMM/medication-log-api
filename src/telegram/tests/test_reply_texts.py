"""Tests for where the bot's replies send the person: the web app, not the API."""

import pytest

from telegram.bot import (
    EMPTY_LIST_REPLY,
    HELP_REPLY,
    INVALID_LINK_REPLY,
    LIST_CUT_LINE,
    NOT_LINKED_REPLY,
)

HOME_PAGE = "https://medication-log-web.thaisdmm.workers.dev/"
TELEGRAM_PAGE = "https://medication-log-web.thaisdmm.workers.dev/telegram"
REPLIES_WITH_DIRECTIONS = [
    pytest.param(NOT_LINKED_REPLY, id="how to link"),
    pytest.param(INVALID_LINK_REPLY, id="link not valid"),
    pytest.param(HELP_REPLY, id="help"),
    pytest.param(EMPTY_LIST_REPLY, id="empty list"),
    pytest.param(LIST_CUT_LINE, id="list cut line"),
]


@pytest.mark.parametrize(
    ("reply", "page"),
    [
        pytest.param(NOT_LINKED_REPLY, TELEGRAM_PAGE, id="how to link"),
        pytest.param(INVALID_LINK_REPLY, TELEGRAM_PAGE, id="link not valid"),
        pytest.param(HELP_REPLY, TELEGRAM_PAGE, id="help, to unlink"),
        pytest.param(HELP_REPLY, HOME_PAGE, id="help, to change the state"),
        pytest.param(EMPTY_LIST_REPLY, HOME_PAGE, id="empty list"),
        pytest.param(LIST_CUT_LINE, HOME_PAGE, id="list cut line"),
    ],
)
def test_reply_gives_the_address_of_the_page_to_open(reply: str, page: str) -> None:
    """A reply that asks the person to do something links the web app page for it."""
    assert page in reply.split()


@pytest.mark.parametrize("reply", REPLIES_WITH_DIRECTIONS)
def test_reply_does_not_send_the_person_to_the_api(reply: str) -> None:
    """No reply names the API or one of its routes."""
    assert "API" not in reply
    assert "/api/" not in reply


def test_how_to_link_reply_says_to_unlink_another_chat_first() -> None:
    """The Telegram page hides the link button while another chat is linked."""
    assert "tap Unlink first" in NOT_LINKED_REPLY


def test_not_valid_reply_says_a_linked_chat_can_send_the_list() -> None:
    """A used link sent again from a linked chat needs no new link."""
    assert "If this chat is already linked, send /list." in INVALID_LINK_REPLY
