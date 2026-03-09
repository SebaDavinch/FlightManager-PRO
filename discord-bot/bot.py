from __future__ import annotations

import asyncio
from datetime import datetime
from typing import Any, Dict, List, Optional

import discord
from discord import app_commands
from discord.ext import commands, tasks

from config import (
	ALERT_POLL_SECONDS,
	ALERTS_FIELD,
	DEFAULT_EMBED_COLOR,
	DEFAULT_LANG,
	DISCORD_BOT_TOKEN,
	DISCORD_FIELD_CANDIDATES,
	DISCORD_GUILD_ID,
	GAME_ADMIN_TOKEN,
	GAME_BACKEND_URL,
	LANG_FIELD,
	POCKETBASE_ADMIN_TOKEN,
	POCKETBASE_URL,
	STATE_FILE,
	parse_color,
)
from game_bridge import GameBackendBridge
from localization import fmt_turn_alert, t, topic_labels
from pb_client import PocketBaseClient
from state_store import JsonStateStore


class FlightManagerDiscordBot(commands.Bot):
	def __init__(self) -> None:
		intents = discord.Intents.default()
		intents.guilds = True
		intents.members = True
		intents.moderation = True
		super().__init__(command_prefix="!", intents=intents)

		self.pb = PocketBaseClient(POCKETBASE_URL, POCKETBASE_ADMIN_TOKEN)
		self.state = JsonStateStore(STATE_FILE)
		self.bridge = GameBackendBridge(GAME_BACKEND_URL, GAME_ADMIN_TOKEN)
		self.started_at = datetime.utcnow()
		self.default_color = parse_color(DEFAULT_EMBED_COLOR)
		self.ticket_topics = ["bug", "account", "other"]

	async def setup_hook(self) -> None:
		self.add_view(TicketPanelView(self))
		if DISCORD_GUILD_ID:
			guild = discord.Object(id=int(DISCORD_GUILD_ID))
			self.tree.copy_global_to(guild=guild)
			await self.tree.sync(guild=guild)
		else:
			await self.tree.sync()

	async def on_ready(self) -> None:
		if not alert_loop.is_running():
			alert_loop.start(self)
		if not status_sync_loop.is_running():
			status_sync_loop.start(self)
		await self.sync_backend_runtime(log_message=f"Bot connected to Discord gateway as {self.user}")
		print(f"[discord-bot] Logged in as {self.user}")

	async def on_app_command_completion(self, interaction: discord.Interaction, command: app_commands.Command) -> None:
		command_name = str(getattr(command, "qualified_name", "") or "").strip() or "unknown"
		if not command_name.startswith("/"):
			command_name = f"/{command_name}"
		description = str(getattr(command, "description", "") or "")
		await self.record_command_usage(command_name, description)

	async def on_app_command_error(self, interaction: discord.Interaction, error: app_commands.AppCommandError) -> None:
		await self.run_blocking(
			self.bridge.append_log,
			"error",
			f"Command error for user {interaction.user.id}: {error}",
			"Commands",
		)

	@staticmethod
	def _format_uptime(started_at: datetime) -> str:
		delta = datetime.utcnow() - started_at
		seconds = max(0, int(delta.total_seconds()))
		days, rem = divmod(seconds, 86400)
		hours, rem = divmod(rem, 3600)
		minutes, _ = divmod(rem, 60)
		if days > 0:
			return f"{days}d {hours}h {minutes}m"
		return f"{hours}h {minutes}m"

	@staticmethod
	def _mask_token(token: str) -> str:
		raw = str(token or "")
		if not raw:
			return ""
		if len(raw) <= 8:
			return "*" * len(raw)
		return f"{raw[:4]}{'•' * (len(raw) - 8)}{raw[-4:]}"

	async def sync_backend_runtime(self, log_message: Optional[str] = None) -> None:
		if not self.bridge.enabled:
			return

		latency_ms = max(0, int((self.latency or 0.0) * 1000))
		guilds_count = len(self.guilds)
		users_count = 0
		for guild in self.guilds:
			users_count += int(guild.member_count or 0)

		stats_patch = {
			"status": "Online",
			"latencyMs": latency_ms,
			"guilds": guilds_count,
			"users": users_count,
			"uptime": self._format_uptime(self.started_at),
		}
		bot_info_patch = {
			"name": str(self.user.name if self.user else "FM:PRO Bot"),
			"description": "Flight Manager: PRO Discord Bot",
			"tokenMasked": self._mask_token(DISCORD_BOT_TOKEN),
			"tokenPreview": "Configured via environment",
		}

		await self.run_blocking(self.bridge.update_runtime, stats_patch, bot_info_patch)
		if log_message:
			await self.run_blocking(self.bridge.append_log, "info", log_message, "Gateway")

	async def record_command_usage(self, command_name: str, description: str = "") -> None:
		if not self.bridge.enabled:
			return
		await self.run_blocking(self.bridge.increment_command_usage, command_name, description, "Game")

	async def run_blocking(self, fn, *args, **kwargs):
		return await asyncio.to_thread(fn, *args, **kwargs)

	async def resolve_linked_user(self, discord_user_id: int) -> Optional[dict]:
		return await self.run_blocking(
			self.pb.find_fm_user_by_discord,
			str(discord_user_id),
			DISCORD_FIELD_CANDIDATES,
		)

	@staticmethod
	def effective_lang(fm_user: Optional[dict]) -> str:
		if not fm_user:
			return DEFAULT_LANG
		val = str(fm_user.get(LANG_FIELD) or DEFAULT_LANG).lower()
		return "ru" if val == "ru" else "en"


bot = FlightManagerDiscordBot()


def is_admin(interaction: discord.Interaction) -> bool:
	if not interaction.guild:
		return False
	if not isinstance(interaction.user, discord.Member):
		return False
	return bool(interaction.user.guild_permissions.administrator)


def render_profile_embed(fm_user: dict, airlines_count: int, lang: str, color: int) -> discord.Embed:
	title = "Профиль игрока" if lang == "ru" else "Player Profile"
	embed = discord.Embed(title=title, color=color)
	embed.add_field(name="ID", value=str(fm_user.get("id") or "-"), inline=True)
	embed.add_field(name="Username", value=str(fm_user.get("username") or "-"), inline=True)
	embed.add_field(name="Email", value=str(fm_user.get("email") or "-"), inline=False)
	embed.add_field(
		name=("Язык" if lang == "ru" else "Language"),
		value=str(fm_user.get(LANG_FIELD) or DEFAULT_LANG),
		inline=True,
	)
	embed.add_field(
		name=("Уведомления" if lang == "ru" else "Alerts"),
		value=str(fm_user.get(ALERTS_FIELD) or "off"),
		inline=True,
	)
	embed.add_field(
		name=("Авиакомпаний" if lang == "ru" else "Airlines"),
		value=str(airlines_count),
		inline=True,
	)
	embed.set_footer(text=str(fm_user.get("created") or ""))
	return embed


def render_airline_embed(airline: dict, fleet_count: int, routes_count: int, finance: Optional[dict], lang: str, color: int) -> discord.Embed:
	title = f"{airline.get('name') or 'Airline'}"
	embed = discord.Embed(title=title, color=color)
	embed.add_field(name="ID", value=str(airline.get("id") or "-"), inline=True)
	embed.add_field(name="IATA", value=str(airline.get("iata_code") or "-"), inline=True)
	embed.add_field(name="ICAO", value=str(airline.get("icao_code") or "-"), inline=True)
	embed.add_field(
		name=("Баланс" if lang == "ru" else "Balance"),
		value=f"${float(airline.get('balance') or 0):,.0f}",
		inline=True,
	)
	embed.add_field(
		name=("Флот" if lang == "ru" else "Fleet"),
		value=str(fleet_count),
		inline=True,
	)
	embed.add_field(
		name=("Маршруты" if lang == "ru" else "Routes"),
		value=str(routes_count),
		inline=True,
	)

	if finance:
		passengers = int(finance.get("passengers") or 0)
		profit = float(finance.get("profit") or 0)
		date_str = f"{int(finance.get('day') or 0):02d}.{int(finance.get('month') or 0):02d}.{int(finance.get('year') or 0)}"
		embed.add_field(
			name=("Последний ход" if lang == "ru" else "Latest Turn"),
			value=date_str,
			inline=True,
		)
		embed.add_field(
			name=("Пассажиры" if lang == "ru" else "Passengers"),
			value=str(passengers),
			inline=True,
		)
		embed.add_field(
			name=("Прибыль" if lang == "ru" else "Profit"),
			value=f"${profit:,.0f}",
			inline=True,
		)
	return embed


def _relation_first_id(value: Any) -> str:
	if isinstance(value, list):
		for item in value:
			candidate = str(item or "").strip()
			if candidate:
				return candidate
		return ""
	return str(value or "").strip()


class TicketFormModal(discord.ui.Modal):
	def __init__(self, app: FlightManagerDiscordBot, topic: str, lang: str):
		title = "Новый тикет" if lang == "ru" else "New Ticket"
		super().__init__(title=title)
		self.app = app
		self.topic = topic
		self.lang = lang
		subject_label = "Тема" if lang == "ru" else "Subject"
		body_label = "Описание" if lang == "ru" else "Description"
		self.subject = discord.ui.TextInput(label=subject_label, max_length=120)
		self.body = discord.ui.TextInput(label=body_label, style=discord.TextStyle.paragraph, max_length=2000)
		self.add_item(self.subject)
		self.add_item(self.body)

	async def on_submit(self, interaction: discord.Interaction) -> None:
		source_message = interaction.message
		if not source_message:
			await interaction.response.send_message("Unable to create ticket thread.", ephemeral=True)
			return

		ts = datetime.utcnow().strftime("%H%M%S")
		thread_name = f"ticket-{interaction.user.name}-{self.topic}-{ts}"[:95]
		try:
			thread = await source_message.create_thread(
				name=thread_name,
				auto_archive_duration=1440,
				reason=f"Ticket by {interaction.user} ({self.topic})",
			)
		except Exception as exc:
			await interaction.response.send_message(f"Thread create failed: {exc}", ephemeral=True)
			return

		labels = topic_labels(self.lang)
		embed = discord.Embed(
			title=self.subject.value,
			description=self.body.value,
			color=self.app.default_color,
			timestamp=datetime.utcnow(),
		)
		embed.add_field(name=("Тема" if self.lang == "ru" else "Topic"), value=labels.get(self.topic, self.topic), inline=True)
		embed.add_field(name=("Автор" if self.lang == "ru" else "Author"), value=interaction.user.mention, inline=True)
		embed.add_field(name="Discord ID", value=str(interaction.user.id), inline=True)

		await thread.send(embed=embed)
		await interaction.response.send_message(t(self.lang, "ticket_created"), ephemeral=True)


class TicketPanelView(discord.ui.View):
	def __init__(self, app: FlightManagerDiscordBot):
		super().__init__(timeout=None)
		self.app = app

	async def _lang_for_user(self, discord_user_id: int) -> str:
		selected = self.app.state.get_nested("ticket_lang", str(discord_user_id), DEFAULT_LANG)
		if selected in ("ru", "en"):
			return selected
		return DEFAULT_LANG

	@discord.ui.select(
		custom_id="ticket:lang",
		placeholder="Language / Язык",
		min_values=1,
		max_values=1,
		options=[
			discord.SelectOption(label="Русский", value="ru", emoji="🇷🇺"),
			discord.SelectOption(label="English", value="en", emoji="🇬🇧"),
		],
	)
	async def lang_select(self, interaction: discord.Interaction, select: discord.ui.Select):
		selected = select.values[0]
		self.app.state.set_nested("ticket_lang", str(interaction.user.id), selected)
		text = "Язык тикетов установлен: Русский" if selected == "ru" else "Ticket language set to English"
		await interaction.response.send_message(text, ephemeral=True)

	async def _open_ticket_modal(self, interaction: discord.Interaction, topic: str) -> None:
		lang = await self._lang_for_user(interaction.user.id)
		await interaction.response.send_modal(TicketFormModal(self.app, topic=topic, lang=lang))

	@discord.ui.button(custom_id="ticket:bug", style=discord.ButtonStyle.danger, label="Bug / Баг")
	async def topic_bug(self, interaction: discord.Interaction, _: discord.ui.Button):
		await self._open_ticket_modal(interaction, "bug")

	@discord.ui.button(custom_id="ticket:account", style=discord.ButtonStyle.primary, label="Account / Аккаунт")
	async def topic_account(self, interaction: discord.Interaction, _: discord.ui.Button):
		await self._open_ticket_modal(interaction, "account")

	@discord.ui.button(custom_id="ticket:other", style=discord.ButtonStyle.secondary, label="Other / Другое")
	async def topic_other(self, interaction: discord.Interaction, _: discord.ui.Button):
		await self._open_ticket_modal(interaction, "other")


@bot.tree.command(name="link", description="Link your game account to Discord")
@app_commands.describe(account_id="fm_users record id")
async def link(interaction: discord.Interaction, account_id: str):
	user_record = await bot.run_blocking(bot.pb.find_fm_user_by_id, account_id)
	lang = DEFAULT_LANG
	if not user_record:
		await interaction.response.send_message(t(lang, "link_not_found"), ephemeral=True)
		return

	ok = await bot.run_blocking(
		bot.pb.link_fm_user_discord,
		account_id,
		str(interaction.user.id),
		DISCORD_FIELD_CANDIDATES,
	)
	if not ok:
		await interaction.response.send_message("Failed to write Discord ID to fm_users record.", ephemeral=True)
		await bot.run_blocking(
			bot.bridge.append_log,
			"error",
			f"Failed to link Discord user {interaction.user.id} to account {account_id}",
			"Auth",
		)
		return

	_ = await bot.run_blocking(bot.pb.set_fm_user_field, account_id, LANG_FIELD, str(user_record.get(LANG_FIELD) or DEFAULT_LANG))
	await interaction.response.send_message(t(lang, "linked_ok"), ephemeral=True)
	await bot.run_blocking(
		bot.bridge.append_log,
		"info",
		f"User linked Discord account: {interaction.user} -> {account_id}",
		"Auth",
	)


@bot.tree.command(name="language", description="Set bot language")
@app_commands.describe(lang="ru or en")
@app_commands.choices(lang=[
	app_commands.Choice(name="Русский", value="ru"),
	app_commands.Choice(name="English", value="en"),
])
async def language(interaction: discord.Interaction, lang: app_commands.Choice[str]):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return
	selected = lang.value
	await bot.run_blocking(bot.pb.set_fm_user_field, linked["id"], LANG_FIELD, selected)
	await interaction.response.send_message(t(selected, "lang_saved"), ephemeral=True)


@bot.tree.command(name="alerts", description="Configure game alerts")
@app_commands.describe(mode="Optional mode: off or dm")
@app_commands.choices(mode=[
	app_commands.Choice(name="off", value="off"),
	app_commands.Choice(name="dm", value="dm"),
])
async def alerts(interaction: discord.Interaction, mode: Optional[app_commands.Choice[str]] = None):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return
	lang = bot.effective_lang(linked)
	if mode is None:
		current_mode = str(linked.get(ALERTS_FIELD) or "off").lower()
		msg = t(lang, "alerts_current").format(mode=current_mode)
		await interaction.response.send_message(msg, ephemeral=True)
		return

	await bot.run_blocking(bot.pb.set_fm_user_field, linked["id"], ALERTS_FIELD, mode.value)
	await interaction.response.send_message(t(lang, "alerts_saved"), ephemeral=True)


@bot.tree.command(name="profile", description="Show your game profile")
async def profile(interaction: discord.Interaction):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return
	lang = bot.effective_lang(linked)
	airlines = await bot.run_blocking(bot.pb.list_user_airlines, str(linked.get("id")))
	embed = render_profile_embed(linked, len(airlines), lang, bot.default_color)
	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.command(name="airline", description="Show your airline stats")
@app_commands.describe(number="Optional airline number from the list (1, 2, 3...) if you have several airlines")
async def airline(interaction: discord.Interaction, number: Optional[int] = None):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return

	lang = bot.effective_lang(linked)
	airlines = await bot.run_blocking(bot.pb.list_user_airlines, str(linked.get("id")))
	if not airlines:
		await interaction.response.send_message(t(lang, "airline_none"), ephemeral=True)
		return

	selected = None
	if number is not None:
		idx = int(number) - 1
		if idx < 0 or idx >= len(airlines):
			await interaction.response.send_message(t(lang, "airline_invalid_number"), ephemeral=True)
			return
		selected = airlines[idx]
		
		if not selected:
			await interaction.response.send_message(t(lang, "airline_not_found"), ephemeral=True)
			return
	elif len(airlines) == 1:
		selected = airlines[0]

	if not selected:
		world_names: Dict[str, str] = {}
		for wid in {str(item.get("world") or "").strip() for item in airlines if str(item.get("world") or "").strip()}:
			world = await bot.run_blocking(bot.pb.get_world, wid)
			world_names[wid] = str((world or {}).get("name") or wid)

		embed = discord.Embed(
			title=t(lang, "airline_multi_title"),
			description=t(lang, "airline_choose_number"),
			color=bot.default_color,
		)
		for idx, item in enumerate(airlines[:25], start=1):
			wid = str(item.get("world") or "").strip()
			world_label = world_names.get(wid, wid or "-")
			embed.add_field(
				name=f"{idx}) {str(item.get('name') or 'Airline')}",
				value=(
					f"IATA/ICAO: {str(item.get('iata_code') or '-')}/{str(item.get('icao_code') or '-')}\n"
					f"World: {world_label}\n"
					f"Balance: ${float(item.get('balance') or 0):,.0f}"
				),
				inline=False,
			)
		await interaction.response.send_message(embed=embed, ephemeral=True)
		return

	world_id = str(selected.get("world") or "")
	routes = await bot.run_blocking(bot.pb.list_routes_by_airline, str(selected.get("id")))
	fleet = await bot.run_blocking(bot.pb.list_fleet_by_airline, str(selected.get("id")), world_id or None)
	finance = await bot.run_blocking(bot.pb.latest_finance_row, str(selected.get("id")), world_id or None)
	embed = render_airline_embed(selected, len(fleet), len(routes), finance, lang, bot.default_color)
	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.command(name="leaderboard", description="Show top airlines for a world")
@app_commands.describe(world="World ID or world name")
@app_commands.autocomplete(world=lambda interaction, current: leaderboard_world_autocomplete(interaction, current))
async def leaderboard(interaction: discord.Interaction, world: str):
	linked = await bot.resolve_linked_user(interaction.user.id)
	lang = bot.effective_lang(linked)

	world_rec = await bot.run_blocking(bot.pb.resolve_world, world)
	if not world_rec:
		await interaction.response.send_message(t(lang, "world_not_found"), ephemeral=True)
		return

	world_id = str(world_rec.get("id") or "").strip()
	world_name = str(world_rec.get("name") or world_id or world)
	airlines = await bot.run_blocking(bot.pb.list_airlines_by_world, world_id, 1000)
	if not airlines:
		await interaction.response.send_message(t(lang, "leaderboard_empty"), ephemeral=True)
		return

	def _airline_value(item: dict) -> float:
		try:
			return float(item.get("net_worth") or item.get("balance") or 0)
		except Exception:
			return 0.0

	top = sorted(airlines, key=_airline_value, reverse=True)[:10]
	title = f"🏆 Leaderboard — {world_name}" if lang != "ru" else f"🏆 Топ авиакомпаний — {world_name}"
	embed = discord.Embed(title=title, color=bot.default_color)

	lines: List[str] = []
	for idx, airline_row in enumerate(top, start=1):
		name = str(airline_row.get("name") or "Airline")
		iata = str(airline_row.get("iata_code") or "--")
		value = _airline_value(airline_row)
		lines.append(f"`{idx:>2}.` **{name}** ({iata}) — `${value:,.0f}`")

	embed.description = "\n".join(lines)
	await interaction.response.send_message(embed=embed, ephemeral=True)


async def leaderboard_world_autocomplete(
	interaction: discord.Interaction,
	current: str,
) -> List[app_commands.Choice[str]]:
	query = str(current or "").strip().lower()
	worlds = await bot.run_blocking(bot.pb.list_worlds)
	choices: List[app_commands.Choice[str]] = []

	for world in worlds:
		world_id = str(world.get("id") or "").strip()
		world_name = str(world.get("name") or world_id).strip()
		if not world_id:
			continue

		search_blob = f"{world_name} {world_id}".lower()
		if query and query not in search_blob:
			continue

		label = world_name if len(world_name) <= 100 else f"{world_name[:97]}..."
		choices.append(app_commands.Choice(name=label, value=world_id))
		if len(choices) >= 25:
			break

	return choices


@bot.tree.command(name="alliance", description="Show your alliance info")
async def alliance(interaction: discord.Interaction):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return

	lang = bot.effective_lang(linked)
	alliance_id = _relation_first_id(linked.get("alliance"))
	if not alliance_id:
		await interaction.response.send_message(t(lang, "not_in_alliance"), ephemeral=True)
		return

	alliance_rec = await bot.run_blocking(bot.pb.get_alliance, alliance_id)
	if not alliance_rec:
		await interaction.response.send_message(t(lang, "alliance_not_found"), ephemeral=True)
		return

	world_id = str(alliance_rec.get("world") or "").strip()
	world_name = world_id
	if world_id:
		world = await bot.run_blocking(bot.pb.get_world, world_id)
		world_name = str((world or {}).get("name") or world_id)

	users_by_relation = await bot.run_blocking(bot.pb.list_users_by_alliance, alliance_id)
	members_rel = alliance_rec.get("members") if isinstance(alliance_rec.get("members"), list) else []

	member_ids = {str(uid.get("id") or "").strip() for uid in users_by_relation if str(uid.get("id") or "").strip()}
	for relation_id in members_rel:
		candidate = str(relation_id or "").strip()
		if candidate:
			member_ids.add(candidate)

	leader_id = str(alliance_rec.get("user") or "").strip()
	leader_name = leader_id or "-"
	if leader_id:
		leader_user = next((u for u in users_by_relation if str(u.get("id") or "").strip() == leader_id), None)
		if not leader_user:
			leader_user = await bot.run_blocking(bot.pb.find_fm_user_by_id, leader_id)
		if leader_user:
			leader_name = str(leader_user.get("username") or leader_user.get("email") or leader_id)

	tag = str(alliance_rec.get("tag") or "").strip()
	title_name = str(alliance_rec.get("alliance_name") or "Alliance")
	title = f"{title_name} [{tag}]" if tag else title_name
	description = str(alliance_rec.get("alliance_desc") or "").strip()

	embed = discord.Embed(title=title, description=(description or None), color=bot.default_color)
	embed.add_field(name=("ID" if lang != "ru" else "ID"), value=alliance_id, inline=True)
	embed.add_field(name=("Leader" if lang != "ru" else "Лидер"), value=leader_name, inline=True)
	embed.add_field(name=("Members" if lang != "ru" else "Участники"), value=str(len(member_ids) or 1), inline=True)
	embed.add_field(name=("World" if lang != "ru" else "Мир"), value=(world_name or "-"), inline=True)
	embed.add_field(name=("Staff" if lang != "ru" else "Офицеры"), value=str(len(alliance_rec.get("staff") or [])), inline=True)
	embed.add_field(name=("Founded" if lang != "ru" else "Основан"), value=str(alliance_rec.get("founded_at") or alliance_rec.get("created") or "-"), inline=True)
	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.command(name="alliance_invite_bot", description="Get bot invite link for alliance Discord server")
async def alliance_invite_bot(interaction: discord.Interaction):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return

	lang = bot.effective_lang(linked)
	alliance_id = _relation_first_id(linked.get("alliance"))
	if not alliance_id:
		await interaction.response.send_message(t(lang, "not_in_alliance"), ephemeral=True)
		return

	resources = await bot.run_blocking(
		bot.bridge.get_alliance_discord_resources,
		alliance_id,
		str(linked.get("id") or ""),
		str(interaction.guild_id or ""),
	)

	invite_url = str((resources or {}).get("invite_url") or "").strip()
	if not invite_url and bot.application_id:
		invite_url = (
			f"https://discord.com/api/oauth2/authorize?client_id={bot.application_id}"
			"&permissions=268437504&scope=bot%20applications.commands"
		)

	if not invite_url:
		await interaction.response.send_message(t(lang, "alliance_invite_unavailable"), ephemeral=True)
		return

	embed = discord.Embed(
		title=("🔗 Приглашение бота для альянса" if lang == "ru" else "🔗 Alliance Bot Invite"),
		description=invite_url,
		color=bot.default_color,
	)
	if interaction.guild:
		embed.add_field(name=("Текущий сервер" if lang == "ru" else "Current server"), value=interaction.guild.name, inline=False)
	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.command(name="alliance_channels", description="View/update alliance Discord channels")
@app_commands.describe(
	leaderboard="Channel for leaderboard posts",
	roster="Channel for roster/member updates",
	announcements="Channel for alliance announcements",
	logs="Channel for alliance logs",
)
async def alliance_channels(
	interaction: discord.Interaction,
	leaderboard: Optional[discord.TextChannel] = None,
	roster: Optional[discord.TextChannel] = None,
	announcements: Optional[discord.TextChannel] = None,
	logs: Optional[discord.TextChannel] = None,
):
	linked = await bot.resolve_linked_user(interaction.user.id)
	if not linked:
		await interaction.response.send_message(t(DEFAULT_LANG, "not_linked"), ephemeral=True)
		return

	lang = bot.effective_lang(linked)
	if interaction.guild is None:
		await interaction.response.send_message(t(lang, "alliance_setup_only_guild"), ephemeral=True)
		return

	alliance_id = _relation_first_id(linked.get("alliance"))
	if not alliance_id:
		await interaction.response.send_message(t(lang, "not_in_alliance"), ephemeral=True)
		return

	settings = await bot.run_blocking(
		bot.bridge.get_alliance_settings,
		alliance_id,
		str(linked.get("id") or ""),
	)
	if not settings:
		await interaction.response.send_message(t(lang, "alliance_settings_unavailable"), ephemeral=True)
		return

	discord_cfg = settings.get("discord_config") if isinstance(settings.get("discord_config"), dict) else {}
	channels_cfg = discord_cfg.get("channels") if isinstance(discord_cfg.get("channels"), dict) else {}
	roles_cfg = discord_cfg.get("roles") if isinstance(discord_cfg.get("roles"), dict) else {}

	provided_any = any(item is not None for item in (leaderboard, roster, announcements, logs))
	if provided_any:
		channels_patch = {
			"leaderboard": str((leaderboard.id if leaderboard else channels_cfg.get("leaderboard") or "")).strip() or None,
			"roster": str((roster.id if roster else channels_cfg.get("roster") or "")).strip() or None,
			"announcements": str((announcements.id if announcements else channels_cfg.get("announcements") or "")).strip() or None,
			"logs": str((logs.id if logs else channels_cfg.get("logs") or "")).strip() or None,
		}

		next_discord_cfg = {
			"connected": True,
			"serverId": str(interaction.guild.id),
			"serverName": interaction.guild.name,
			"botInviteUrl": str(discord_cfg.get("botInviteUrl") or ""),
			"channels": channels_patch,
			"roles": {
				"leader": roles_cfg.get("leader"),
				"officer": roles_cfg.get("officer"),
				"member": roles_cfg.get("member"),
			},
			"autoCreate": bool(discord_cfg.get("autoCreate") or False),
		}

		updated = await bot.run_blocking(
			bot.bridge.set_alliance_settings,
			alliance_id,
			str(linked.get("id") or ""),
			next_discord_cfg,
			None,
		)
		if not updated:
			await interaction.response.send_message(t(lang, "alliance_settings_unavailable"), ephemeral=True)
			return

		settings = updated
		discord_cfg = settings.get("discord_config") if isinstance(settings.get("discord_config"), dict) else next_discord_cfg
		channels_cfg = discord_cfg.get("channels") if isinstance(discord_cfg.get("channels"), dict) else channels_patch

	def _render_channel(value: Any) -> str:
		cid = str(value or "").strip()
		return f"<#{cid}>" if cid else "-"

	title = t(lang, "alliance_channels_saved") if provided_any else t(lang, "alliance_channels_current")
	embed = discord.Embed(title=title, color=bot.default_color)
	embed.add_field(name="Leaderboard", value=_render_channel(channels_cfg.get("leaderboard")), inline=False)
	embed.add_field(name="Roster", value=_render_channel(channels_cfg.get("roster")), inline=False)
	embed.add_field(name="Announcements", value=_render_channel(channels_cfg.get("announcements")), inline=False)
	embed.add_field(name="Logs", value=_render_channel(channels_cfg.get("logs")), inline=False)
	embed.add_field(name=("Server" if lang != "ru" else "Сервер"), value=str(discord_cfg.get("serverName") or interaction.guild.name), inline=False)

	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.command(name="ticket_panel", description="Post ticket panel (admin)")
@app_commands.describe(channel="Channel where panel should be posted")
async def ticket_panel(interaction: discord.Interaction, channel: Optional[discord.TextChannel] = None):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return

	target = channel or interaction.channel
	if not isinstance(target, discord.TextChannel):
		await interaction.response.send_message("Use this in a text channel.", ephemeral=True)
		return

	embed = discord.Embed(
		title="🎫 Support / Поддержка",
		description=(
			"1) Choose language\n"
			"2) Click topic button\n"
			"3) Fill modal form\n"
			"A thread will be created automatically.\n\n"
			"1) Выберите язык\n"
			"2) Нажмите тему\n"
			"3) Заполните форму\n"
			"Ветка тикета создастся автоматически."
		),
		color=bot.default_color,
	)
	await target.send(embed=embed, view=TicketPanelView(bot))
	await interaction.response.send_message("Ticket panel posted.", ephemeral=True)


@bot.tree.command(name="news_config", description="Set default news channel and color (admin)")
@app_commands.describe(channel="Default channel", color_hex="Hex color, e.g. #8b5cf6")
async def news_config(interaction: discord.Interaction, channel: discord.TextChannel, color_hex: Optional[str] = None):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return

	gid = str(interaction.guild_id or 0)
	color_value = parse_color(color_hex or DEFAULT_EMBED_COLOR, bot.default_color)
	bot.state.set_nested("news_config", gid, {"channel_id": channel.id, "color": color_value})
	await interaction.response.send_message("News config saved.", ephemeral=True)


@bot.tree.command(name="news_post", description="Publish news embed (admin)")
@app_commands.describe(
	title="News title",
	content="News content",
	channel="Target channel (optional)",
	color_hex="Embed hex color (optional)",
)
async def news_post(
	interaction: discord.Interaction,
	title: str,
	content: str,
	channel: Optional[discord.TextChannel] = None,
	color_hex: Optional[str] = None,
):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return

	guild_id = str(interaction.guild_id or 0)
	saved = bot.state.get_nested("news_config", guild_id, {}) or {}
	target_channel = channel
	if not target_channel:
		cid = saved.get("channel_id")
		if cid and interaction.guild:
			target_channel = interaction.guild.get_channel(int(cid))
	if not target_channel:
		target_channel = interaction.channel if isinstance(interaction.channel, discord.TextChannel) else None

	if not isinstance(target_channel, discord.TextChannel):
		await interaction.response.send_message("No target channel resolved.", ephemeral=True)
		return

	color = parse_color(color_hex or "", int(saved.get("color") or bot.default_color))
	embed = discord.Embed(title=title, description=content, color=color, timestamp=datetime.utcnow())
	await target_channel.send(embed=embed)
	await interaction.response.send_message(t(DEFAULT_LANG, "news_posted"), ephemeral=True)


@bot.tree.context_menu(name="Profile Info")
async def admin_profile_info(interaction: discord.Interaction, member: discord.Member):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return

	linked = await bot.resolve_linked_user(member.id)
	if not linked:
		await interaction.response.send_message("No linked game profile.", ephemeral=True)
		return
	airlines = await bot.run_blocking(bot.pb.list_user_airlines, str(linked.get("id")))
	lang = bot.effective_lang(linked)
	embed = render_profile_embed(linked, len(airlines), lang, bot.default_color)
	embed.title = f"Admin: {member.display_name}"
	await interaction.response.send_message(embed=embed, ephemeral=True)


@bot.tree.context_menu(name="Kick Member")
async def admin_kick(interaction: discord.Interaction, member: discord.Member):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return
	if not interaction.guild:
		await interaction.response.send_message("Guild only.", ephemeral=True)
		return
	try:
		await member.kick(reason=f"Kick by {interaction.user}")
		await interaction.response.send_message(f"Kicked {member.mention}", ephemeral=True)
	except Exception as exc:
		await interaction.response.send_message(f"Kick failed: {exc}", ephemeral=True)


@bot.tree.context_menu(name="Ban Member")
async def admin_ban(interaction: discord.Interaction, member: discord.Member):
	if not is_admin(interaction):
		await interaction.response.send_message(t(DEFAULT_LANG, "admin_only"), ephemeral=True)
		return
	if not interaction.guild:
		await interaction.response.send_message("Guild only.", ephemeral=True)
		return
	try:
		await interaction.guild.ban(member, reason=f"Ban by {interaction.user}", delete_message_days=0)
		await interaction.response.send_message(f"Banned {member.mention}", ephemeral=True)
	except Exception as exc:
		await interaction.response.send_message(f"Ban failed: {exc}", ephemeral=True)


@tasks.loop(seconds=max(ALERT_POLL_SECONDS, 20))
async def alert_loop(app: FlightManagerDiscordBot):
	users = await app.run_blocking(app.pb.list_users_for_alerts)
	for user in users:
		alerts_mode = str(user.get(ALERTS_FIELD) or "off").lower()
		if alerts_mode != "dm":
			continue

		discord_id = None
		for field in DISCORD_FIELD_CANDIDATES:
			value = user.get(field)
			if value:
				discord_id = str(value)
				break
		if not discord_id:
			continue

		lang = app.effective_lang(user)

		target_user = app.get_user(int(discord_id))
		if target_user is None:
			try:
				target_user = await app.fetch_user(int(discord_id))
			except Exception:
				continue

		feed_payload = await app.run_blocking(app.bridge.get_discord_notify_feed, discord_id, 20, False)
		feed_items = feed_payload.get("items") if isinstance(feed_payload, dict) and isinstance(feed_payload.get("items"), list) else []
		sent_notification_ids: List[str] = []
		for item in reversed(feed_items):
			item_id = str(item.get("id") or "").strip()
			title = str(item.get("title") or "Notification").strip()
			body = str(item.get("message") or "").strip()
			timestamp = str(item.get("timestamp") or "").strip()

			if not body:
				body = "-"

			message = f"🔔 {title}\n{body}"
			if timestamp:
				message += f"\n`{timestamp}`"

			try:
				await target_user.send(message)
				if item_id:
					sent_notification_ids.append(item_id)
			except Exception:
				continue

		if sent_notification_ids:
			await app.run_blocking(app.bridge.ack_discord_notifications, discord_id, sent_notification_ids)

		prefs_payload = await app.run_blocking(app.bridge.get_discord_notify_preferences, discord_id)
		notifications_cfg = prefs_payload.get("notifications") if isinstance(prefs_payload, dict) and isinstance(prefs_payload.get("notifications"), dict) else {}
		allow_turn_summary = bool(notifications_cfg.get("discordDM", True) and notifications_cfg.get("gameAlerts", True))
		if not allow_turn_summary:
			continue

		airlines = await app.run_blocking(app.pb.list_user_airlines, str(user.get("id") or ""))
		if not airlines:
			continue

		for airline in airlines:
			airline_id = str(airline.get("id") or "")
			world_id = str(airline.get("world") or "")
			if not airline_id:
				continue

			finance = await app.run_blocking(app.pb.latest_finance_row, airline_id, world_id or None)
			if not finance:
				continue

			day = int(finance.get("day") or 0)
			month = int(finance.get("month") or 0)
			year = int(finance.get("year") or 0)
			if day <= 0 or month <= 0 or year <= 0:
				continue

			turn_key = f"{year:04d}-{month:02d}-{day:02d}"
			state_key = f"{discord_id}:{airline_id}"
			prev_turn = app.state.get_nested("last_turn", state_key, "")
			if prev_turn == turn_key:
				continue

			passengers = int(finance.get("passengers") or 0)
			profit = float(finance.get("profit") or 0)
			date_str = f"{day:02d}.{month:02d}.{year:04d}"
			message = fmt_turn_alert(lang, date_str, passengers, profit, str(airline.get("name") or airline_id))
			try:
				await target_user.send(message)
				app.state.set_nested("last_turn", state_key, turn_key)
			except Exception:
				continue


@tasks.loop(seconds=300)
async def status_sync_loop(app: FlightManagerDiscordBot):
	await app.sync_backend_runtime()


if __name__ == "__main__":
	if not DISCORD_BOT_TOKEN:
		raise RuntimeError("DISCORD_BOT_TOKEN is required in environment")
	bot.run(DISCORD_BOT_TOKEN)
