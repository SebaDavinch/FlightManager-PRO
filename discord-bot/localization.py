from typing import Dict

TEXTS: Dict[str, Dict[str, str]] = {
    "linked_ok": {
        "ru": "Аккаунт успешно привязан к Discord.",
        "en": "Game account was linked to Discord successfully.",
    },
    "link_not_found": {
        "ru": "Игровой аккаунт не найден. Проверь ID.",
        "en": "Game account was not found. Check the ID.",
    },
    "not_linked": {
        "ru": "Аккаунт не привязан. Используй /link account_id:<id>",
        "en": "Account is not linked. Use /link account_id:<id>",
    },
    "alerts_saved": {
        "ru": "Настройки уведомлений сохранены.",
        "en": "Alert settings were saved.",
    },
    "lang_saved": {
        "ru": "Язык бота обновлён.",
        "en": "Bot language was updated.",
    },
    "admin_only": {
        "ru": "Команда доступна только администраторам сервера.",
        "en": "This command is available to server administrators only.",
    },
    "airline_choose_id": {
        "ru": "У тебя несколько авиакомпаний. Укажи airline_id в команде /airline.",
        "en": "You have multiple airlines. Provide airline_id in /airline.",
    },
    "airline_choose_number": {
        "ru": "У тебя несколько авиакомпаний. Запусти /airline и укажи номер из списка (1, 2, 3...).",
        "en": "You have multiple airlines. Run /airline with a number from the list (1, 2, 3...).",
    },
    "airline_invalid_number": {
        "ru": "Неверный номер авиакомпании. Выбери номер из списка (1, 2, 3...).",
        "en": "Invalid airline number. Pick a number from the list (1, 2, 3...).",
    },
    "airline_not_found": {
        "ru": "Авиакомпания не найдена или не принадлежит этому аккаунту.",
        "en": "Airline was not found or does not belong to this account.",
    },
    "airline_none": {
        "ru": "Для этого профиля авиакомпании не найдены.",
        "en": "No airlines found for this profile.",
    },
    "airline_multi_title": {
        "ru": "У вас несколько авиакомпаний",
        "en": "You have multiple airlines",
    },
    "alerts_current": {
        "ru": "Текущий режим игровых алертов: {mode}.",
        "en": "Current game alerts mode: {mode}.",
    },
    "world_not_found": {
        "ru": "Мир не найден. Укажите ID или точное имя мира.",
        "en": "World was not found. Use world ID or exact world name.",
    },
    "leaderboard_empty": {
        "ru": "В этом мире пока нет авиакомпаний.",
        "en": "No airlines found in this world yet.",
    },
    "not_in_alliance": {
        "ru": "Вы не состоите в альянсе.",
        "en": "You are not in an alliance.",
    },
    "alliance_not_found": {
        "ru": "Альянс не найден или уже удалён.",
        "en": "Alliance was not found or was removed.",
    },
    "alliance_setup_only_guild": {
        "ru": "Эту команду нужно запускать в Discord-сервере (не в ЛС).",
        "en": "Use this command inside a Discord server (not in DMs).",
    },
    "alliance_invite_unavailable": {
        "ru": "Не удалось получить ссылку приглашения бота.",
        "en": "Could not resolve bot invite URL.",
    },
    "alliance_channels_saved": {
        "ru": "Каналы альянса в Discord сохранены.",
        "en": "Alliance Discord channels were saved.",
    },
    "alliance_channels_current": {
        "ru": "Текущие каналы альянса в Discord:",
        "en": "Current alliance Discord channels:",
    },
    "alliance_settings_unavailable": {
        "ru": "Не удалось получить/обновить настройки альянса. Проверь права лидера/офицера.",
        "en": "Could not read/update alliance settings. Check leader/officer permissions.",
    },
    "ticket_created": {
        "ru": "Тикет создан, ветка открыта.",
        "en": "Ticket was created and thread is open.",
    },
    "news_posted": {
        "ru": "Новость опубликована.",
        "en": "News was posted.",
    },
}


def t(lang: str, key: str) -> str:
    lang_key = "ru" if (lang or "").lower() == "ru" else "en"
    return TEXTS.get(key, {}).get(lang_key, key)


def fmt_turn_alert(lang: str, date_str: str, passengers: int, profit: float, airline_name: str) -> str:
    if (lang or "").lower() == "ru":
        return f"Новый ход. Дата {date_str} перевезено пассажиров: {passengers}, прибыль: ${profit:,.0f}"
    return f"New turn. Date {date_str} passengers carried: {passengers}, profit: ${profit:,.0f}"


def topic_labels(lang: str) -> Dict[str, str]:
    if (lang or "").lower() == "ru":
        return {
            "bug": "Баг/ошибка",
            "account": "Аккаунт/доступ",
            "other": "Другое",
        }
    return {
        "bug": "Bug/Error",
        "account": "Account/Access",
        "other": "Other",
    }
