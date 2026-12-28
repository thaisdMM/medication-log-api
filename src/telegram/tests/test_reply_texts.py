"""Tests for what the bot's replies say and the web app pages they give."""

import pytest
from django.utils.functional import Promise
from django.utils.text import format_lazy

from telegram.bot import (
    EMPTY_LIST_REPLY,
    HELP_REPLY,
    INVALID_LINK_REPLY,
    LIST_CUT_LINE,
    NOT_LINKED_REPLY,
)
from tests.portuguese import in_portuguese

HOME_PAGE = "https://medication-log-web.thaisdmm.workers.dev/"
TELEGRAM_PAGE = "https://medication-log-web.thaisdmm.workers.dev/telegram"
ACCOUNT_SETTINGS_PAGE = (
    "https://medication-log-web.thaisdmm.workers.dev/account-settings"
)
CUT_LINE = format_lazy(LIST_CUT_LINE, count=2, home_page=HOME_PAGE)
REPLIES_WITH_DIRECTIONS = [
    pytest.param(NOT_LINKED_REPLY, id="how to link"),
    pytest.param(INVALID_LINK_REPLY, id="link not valid"),
    pytest.param(HELP_REPLY, id="help"),
    pytest.param(EMPTY_LIST_REPLY, id="empty list"),
    pytest.param(CUT_LINE, id="list cut line"),
]
REPLIES_WITH_PAGES = [
    pytest.param(NOT_LINKED_REPLY, TELEGRAM_PAGE, id="how to link"),
    pytest.param(INVALID_LINK_REPLY, TELEGRAM_PAGE, id="link not valid"),
    pytest.param(HELP_REPLY, TELEGRAM_PAGE, id="help, to unlink"),
    pytest.param(HELP_REPLY, HOME_PAGE, id="help, to change the state"),
    pytest.param(HELP_REPLY, ACCOUNT_SETTINGS_PAGE, id="help, to delete the account"),
    pytest.param(EMPTY_LIST_REPLY, HOME_PAGE, id="empty list"),
    pytest.param(CUT_LINE, HOME_PAGE, id="list cut line"),
]


@pytest.mark.parametrize(("reply", "page"), REPLIES_WITH_PAGES)
def test_reply_gives_the_address_of_the_page_to_open(reply: Promise, page: str) -> None:
    """A reply that asks the person to do something links the web app page for it."""
    assert page in str(reply).split()


@pytest.mark.parametrize(("reply", "page"), REPLIES_WITH_PAGES)
def test_reply_in_portuguese_gives_the_address_of_the_same_page(
    reply: Promise, page: str
) -> None:
    """The Portuguese version of a reply links the same web app page."""
    assert page in in_portuguese(reply).split()


@pytest.mark.parametrize("reply", REPLIES_WITH_DIRECTIONS)
def test_reply_does_not_send_the_person_to_the_api(reply: Promise) -> None:
    """No reply names the API or one of its routes."""
    assert "API" not in str(reply)
    assert "/api/" not in str(reply)


def test_how_to_link_reply_says_to_unlink_another_chat_first() -> None:
    """The Telegram page hides the link button while another chat is linked."""
    assert "tap Unlink first" in NOT_LINKED_REPLY


def test_not_valid_reply_says_a_linked_chat_can_send_the_list() -> None:
    """A used link sent again from a linked chat needs no new link."""
    assert "If this chat is already linked, send /list." in INVALID_LINK_REPLY


def test_help_says_deleting_the_account_deletes_the_medications() -> None:
    """The person reads that the medications go with the account."""
    assert "this also deletes your medications" in HELP_REPLY


def test_help_says_deleting_the_account_deletes_the_telegram_link() -> None:
    """The person reads that the Telegram link goes with the account."""
    assert "your Telegram link" in HELP_REPLY


def test_help_says_deleting_the_account_cannot_be_undone() -> None:
    """The person reads that a deleted account does not come back."""
    assert "It cannot be undone." in HELP_REPLY
