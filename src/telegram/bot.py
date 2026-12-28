"""The bot's replies: how it reads a message and what it answers."""

from datetime import timedelta
from decimal import Decimal
from typing import Any

from django.conf import settings
from django.utils.functional import Promise
from django.utils.text import format_lazy
from django.utils.translation import get_supported_language_variant
from django.utils.translation import gettext_lazy as _

from medications.models import ConcentrationUnit, Medication, MedicationForm
from telegram.models import LINK_CODE_LIFETIME, TelegramLink, TelegramLinkCode
from users.models import User

LINK_CODE_MINUTES = LINK_CODE_LIFETIME // timedelta(minutes=1)
WEB_APP_ADDRESS = "https://medication-log-web.thaisdmm.workers.dev"
HOME_PAGE = f"{WEB_APP_ADDRESS}/"
TELEGRAM_PAGE = f"{WEB_APP_ADDRESS}/telegram"
ACCOUNT_SETTINGS_PAGE = f"{WEB_APP_ADDRESS}/account-settings"
LINKED_REPLY = _("Your account is linked. Send /list to see your medications in use.")
INVALID_LINK_REPLY = format_lazy(
    _(
        "This link is not valid.\n"
        "\n"
        "Generate a new link on the Telegram page and open it within "
        "{minutes} minutes: {telegram_page}\n"
        "\n"
        "If this chat is already linked, send /list."
    ),
    minutes=LINK_CODE_MINUTES,
    telegram_page=TELEGRAM_PAGE,
)
NOT_LINKED_REPLY = format_lazy(
    _(
        "This chat is not linked to an account.\n"
        "\n"
        "Link it\n"
        "- Open the Telegram page: {telegram_page}\n"
        "- If the page says Telegram is linked, tap Unlink first.\n"
        "- Tap Generate a link and open the link within {minutes} minutes."
    ),
    minutes=LINK_CODE_MINUTES,
    telegram_page=TELEGRAM_PAGE,
)
HELP_REPLY = format_lazy(
    _(
        "This bot shows the medications in use in your Medication Log account.\n"
        "\n"
        "/list\n"
        "- Shows your medications in use, with concentration and form.\n"
        "- Note: suspended medications do not appear. Change their state on your "
        "medications page: {home_page}\n"
        "\n"
        "Unlink this chat\n"
        "- Tap Unlink on the Telegram page: {telegram_page}\n"
        "\n"
        "Delete your account\n"
        "- Tap Delete account on the account settings page: "
        "{account_settings_page}\n"
        "- Note: this also deletes your medications and your Telegram link. "
        "It cannot be undone."
    ),
    home_page=HOME_PAGE,
    telegram_page=TELEGRAM_PAGE,
    account_settings_page=ACCOUNT_SETTINGS_PAGE,
)
EMPTY_LIST_REPLY = format_lazy(
    _(
        "You have no medications in use.\n"
        "\n"
        "- Add a medication on your medications page: {home_page}\n"
        "- Suspended medications do not appear. Change their state on that page."
    ),
    home_page=HOME_PAGE,
)
LIST_TITLE = _("Your medications in use:")
LIST_CUT_LINE = _(
    "- ...and {count} more. See the full list on your medications page: {home_page}"
)
OTHER_UNIT = _("other unit")
FORM_NAMES: dict[MedicationForm, str | Promise] = {
    MedicationForm.TABLET: _("tablet"),
    MedicationForm.CAPSULE: _("capsule"),
    MedicationForm.DROP: _("drop"),
    MedicationForm.ML: "ml",
    MedicationForm.SACHET: _("sachet"),
    MedicationForm.PATCH: _("patch"),
    MedicationForm.SUPPOSITORY: _("suppository"),
    MedicationForm.OINTMENT: _("ointment"),
    MedicationForm.OTHER: _("other form"),
}
MESSAGE_LIMIT = 4096
START_COMMAND = "/start"
LIST_COMMAND = "/list"


def sender_language(message: dict[str, Any]) -> str:
    """Return the language to answer a message in.

    Args:
        message: The message Telegram delivers.

    Returns:
        str: The supported language closest to the one of the sender's Telegram;
            the default language when there is none.
    """
    sender = message.get("from")
    language = sender.get("language_code") if isinstance(sender, dict) else None
    if not isinstance(language, str):
        return settings.LANGUAGE_CODE
    try:
        return get_supported_language_variant(language)
    except LookupError:
        return settings.LANGUAGE_CODE


def private_message(
    update: dict[str, Any] | list[Any],
) -> tuple[int, str, str] | None:
    """Return the chat, the text and the language of a message in a private chat.

    Args:
        update: The update Telegram delivers.

    Returns:
        tuple[int, str, str] | None: The chat id, the text, empty for a message
            without text, and the language to answer in; None when the update is
            not a message sent in a private chat.
    """
    if not isinstance(update, dict):
        return None
    message = update.get("message")
    if not isinstance(message, dict):
        return None
    chat = message.get("chat")
    if not isinstance(chat, dict):
        return None
    text = message.get("text", "")
    chat_id = chat.get("id")
    if not isinstance(text, str) or not isinstance(chat_id, int):
        return None
    if chat.get("type") != "private":
        return None
    return chat_id, text, sender_language(message)


def concentration_text(value: Decimal, unit: str) -> str:
    """Return a concentration as the list shows it.

    Args:
        value: The concentration value of a medication.
        unit: The concentration unit, empty when not chosen.

    Returns:
        str: The value without trailing zeros, then the unit when there is one.
    """
    number = f"{value.normalize():f}"
    if not unit:
        return number
    return f"{number} {OTHER_UNIT if unit == ConcentrationUnit.OTHER else unit}"


def medication_line(medication: Medication) -> str:
    """Return the line of the list that shows one medication.

    Args:
        medication: A medication of the list.

    Returns:
        str: The name, then the concentration and the form when recorded,
            separated by a middle dot.
    """
    parts = [medication.name]
    if medication.concentration_value is not None:
        parts.append(
            concentration_text(
                medication.concentration_value, medication.concentration_unit
            )
        )
    if medication.form:
        parts.append(str(FORM_NAMES[MedicationForm(medication.form)]))
    return "- " + " · ".join(parts)


def fit_in_one_message(lines: list[str]) -> str:
    """Return the list reply, cut to the message limit when it is longer.

    Args:
        lines: The lines of the list, one per medication.

    Returns:
        str: The title and every line; when that is over the limit, the title,
            as many lines as fit and a last line counting the ones left out.
    """
    shown = len(lines)
    title = str(LIST_TITLE)
    reply = "\n".join([title, *lines])
    while len(reply) > MESSAGE_LIMIT:
        shown -= 1
        cut_line = LIST_CUT_LINE.format(count=len(lines) - shown, home_page=HOME_PAGE)
        reply = "\n".join([title, *lines[:shown], cut_line])
    return reply


def list_reply(account: User) -> str:
    """Return the reply to the list command for the account linked to the chat.

    Args:
        account: The account linked to the chat.

    Returns:
        str: The account's medications in use, or the empty list reply.
    """
    lines = [
        medication_line(medication)
        for medication in Medication.objects.in_use_by(account)
    ]
    if not lines:
        return str(EMPTY_LIST_REPLY)
    return fit_in_one_message(lines)


def answer_message(chat_id: int, text: str) -> str:
    """Link the chat when the message is a start with a code; return the reply.

    Args:
        chat_id: The chat the message came from.
        text: The text of the message, empty when it has none.

    Returns:
        str: The linked or not-valid reply to a start command with a code; the
            reply on how to link for a chat with no link; the list for the
            list command; the help text for anything else. Written in the
            active language.
    """
    command, _, argument = text.partition(" ")
    if command == START_COMMAND and argument:
        linked = TelegramLinkCode.objects.link_chat(argument, chat_id)
        return str(LINKED_REPLY if linked else INVALID_LINK_REPLY)
    link = TelegramLink.objects.filter(chat_id=chat_id).first()
    if link is None:
        return str(NOT_LINKED_REPLY)
    if command == LIST_COMMAND:
        return list_reply(link.account)
    return str(HELP_REPLY)
