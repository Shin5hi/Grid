package com.discordbotmaker.android.state

import android.app.Application
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.discordbotmaker.android.model.*
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class GridViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = application.getSharedPreferences("grid_state_v1", Context.MODE_PRIVATE)

    var lang by mutableStateOf(loadLang())
        private set
    var discordUsername by mutableStateOf(prefs.getString("discord_username", "") ?: "")
        private set
    var discordContact by mutableStateOf(prefs.getString("discord_contact", "") ?: "")
        private set
    var discordVerified by mutableStateOf(prefs.getBoolean("discord_verified", false))
        private set
    var discordId by mutableStateOf(prefs.getString("discord_id", "") ?: "")
        private set
    var bots by mutableStateOf(loadBots())
        private set
    var activeBotId by mutableStateOf<String?>(prefs.getString("active_bot_id", null))
        private set
    var commands by mutableStateOf(loadCommands())
        private set
    var autoModConfig by mutableStateOf(loadAutoMod())
        private set
    var musicState by mutableStateOf(MusicPlayerState())
        private set
    var logs by mutableStateOf<List<LogEntry>>(emptyList())
        private set
    var isConsoleConnected by mutableStateOf(false)
        private set
    var autoScroll by mutableStateOf(true)
        private set
    var messages by mutableStateOf(defaultMessages())
        private set
    var notes by mutableStateOf(loadNotes())
        private set
    var customChannelsByCat by mutableStateOf(loadCustomChannels())
        private set
    var notifications by mutableStateOf<List<NotificationItem>>(emptyList())
        private set

    private var musicJob: Job? = null

    val activeBot: BotProfile?
        get() = bots.firstOrNull { it.id == activeBotId } ?: bots.firstOrNull()

    val botStatus: BotStatus
        get() {
            val bot = activeBot ?: return BotStatus(
                discordUsername = discordUsername,
                discordContact = discordContact,
                discordVerified = discordVerified,
                discordId = discordId
            )
            return BotStatus(
                isOnline = bot.isOnline,
                botName = bot.botName,
                serverCount = bot.serverCount,
                memberCount = bot.memberCount,
                uptimeFormatted = bot.uptimeFormatted,
                ping = bot.ping,
                specialization = bot.specialization,
                applicationId = bot.applicationId,
                messageContentIntent = bot.messageContentIntent,
                discordUsername = discordUsername,
                discordContact = discordContact,
                discordVerified = discordVerified,
                discordId = discordId
            )
        }

    val treeCategories: List<TreeCategory>
        get() {
            val spec = activeBot?.specialization
            return BASE_CATEGORIES.map { cat ->
                val custom = customChannelsByCat[cat.id].orEmpty()
                val boost = when {
                    spec == BotSpecialization.MODERATION && cat.id == "organize" -> 6
                    spec == BotSpecialization.MUSIC && (cat.id == "create" || cat.id == "automate") -> 5
                    spec == BotSpecialization.COMMUNITY && (cat.id == "create" || cat.id == "inbox") -> 4
                    spec == BotSpecialization.ALL_IN_ONE -> 8
                    else -> 0
                }
                val updatedChannels = cat.channels.map { ch ->
                    when {
                        ch.id == "notes-hub" -> ch.copy(count = notes.size)
                        ch.id == "devtools" -> ch.copy(count = ch.count + commands.size)
                        ch.id == "auto-mod" && autoModConfig.toxicityFilterEnabled -> ch.copy(count = ch.count + 1)
                        else -> ch
                    }
                }
                cat.copy(
                    count = cat.count + boost + custom.size,
                    channels = updatedChannels + custom
                )
            }
        }

    val activityData: List<ActivityDataPoint>
        get() {
            val boost = when (activeBot?.specialization) {
                BotSpecialization.MODERATION -> 40
                BotSpecialization.MUSIC -> 55
                BotSpecialization.COMMUNITY -> 30
                BotSpecialization.ALL_IN_ONE -> 85
                null -> 0
            }
            val base = listOf(
                "Mon" to 120,
                "Tue" to 185,
                "Wed" to 142,
                "Thu" to 230,
                "Fri" to 198,
                "Sat" to 310,
                "Sun" to 265
            )
            return base.mapIndexed { idx, (label, v) ->
                ActivityDataPoint(label, v + boost + commands.size * (idx + 2))
            }
        }

    fun updateLanguage(next: AppLang) {
        lang = next
        prefs.edit().putString("lang", next.code).apply()
    }

    fun saveDiscordAccount(
        username: String,
        contact: String,
        verified: Boolean,
        id: String = ""
    ) {
        val cleanUser = username.trim()
        val cleanContact = contact.trim()
        val cleanId = id.trim()
        discordUsername = cleanUser
        discordContact = cleanContact
        discordVerified = verified
        discordId = cleanId
        prefs.edit()
            .putString("discord_username", cleanUser)
            .putString("discord_contact", cleanContact)
            .putBoolean("discord_verified", verified)
            .putString("discord_id", cleanId)
            .apply()
        if (verified && cleanUser.isNotEmpty()) {
            appendLog(LogLevel.INFO, "auth", "Signed in with verified official Discord account '$cleanUser'.")
        }
    }

    fun deployBot(
        token: String,
        botName: String,
        applicationId: String,
        specialization: BotSpecialization,
        messageContentIntent: Boolean
    ) {
        if (token.isBlank()) return
        val trimmed = botName.trim()
        val (servers, members, ping) = specMetrics(specialization)
        val created = BotProfile(
            id = "bot-${System.currentTimeMillis()}",
            botName = trimmed,
            applicationId = applicationId.trim(),
            specialization = specialization,
            messageContentIntent = messageContentIntent,
            isOnline = true,
            serverCount = servers,
            memberCount = members,
            uptimeFormatted = "1m",
            ping = ping,
            createdAt = System.currentTimeMillis()
        )
        bots = listOf(created) + bots
        activeBotId = created.id
        isConsoleConnected = true
        saveBots()
        prefs.edit().putString("active_bot_id", activeBotId).apply()
        appendLog(LogLevel.SYSTEM, "deployer", "Deployment initiated bot=$trimmed spec=${specialization.id} region=us-east-1")
        appendLog(LogLevel.INFO, "bot", "'$trimmed' is now online (token not stored by Grid).")
        pushNotification(
            if (lang == AppLang.ES) "Bot desplegado: $trimmed" else "Bot deployed: $trimmed",
            if (lang == AppLang.ES) "${specialization.id} · $servers servidores" else "${specialization.id} · $servers servers"
        )
    }

    fun selectBot(botId: String) {
        activeBotId = botId
        prefs.edit().putString("active_bot_id", botId).apply()
        bots.firstOrNull { it.id == botId }?.let {
            appendLog(LogLevel.INFO, "grid", "Switched active bot to '${it.botName}'.")
        }
    }

    fun deleteBot(botId: String) {
        bots = bots.filterNot { it.id == botId }
        if (activeBotId == botId) {
            activeBotId = bots.firstOrNull()?.id
            prefs.edit().putString("active_bot_id", activeBotId).apply()
        }
        saveBots()
        appendLog(LogLevel.WARN, "grid", "Removed bot instance $botId.")
    }

    fun toggleBotOnline() {
        val current = activeBot ?: return
        val nextOnline = !current.isOnline
        val (_, _, ping) = specMetrics(current.specialization)
        bots = bots.map {
            if (it.id == current.id) {
                it.copy(
                    isOnline = nextOnline,
                    ping = if (nextOnline) ping else 0,
                    uptimeFormatted = if (nextOnline) "1m" else "-"
                )
            } else it
        }
        saveBots()
        appendLog(
            if (nextOnline) LogLevel.INFO else LogLevel.WARN,
            "bot",
            if (nextOnline) "'${current.botName}' reconnected to Discord gateway."
            else "'${current.botName}' went offline."
        )
    }

    fun saveCommand(command: BotCommand, originalName: String? = null) {
        commands = when {
            originalName != null -> commands.map { if (it.name == originalName) command else it }
            commands.any { it.name == command.name } -> commands.map { if (it.name == command.name) command else it }
            else -> commands + command
        }
        saveCommands()
        appendLog(LogLevel.SYSTEM, "commands", "Command '/${command.name}' saved type=${command.responseType.name}")
        pushNotification("/${command.name}", command.responseType.name)
    }

    fun deleteCommand(command: BotCommand) {
        commands = commands.filterNot { it.name == command.name }
        saveCommands()
        appendLog(LogLevel.SYSTEM, "commands", "Command '/${command.name}' deleted")
    }

    fun syncCommandsToCloud() {
        saveCommands()
        appendLog(LogLevel.SYSTEM, "commands", "Synced ${commands.size} command(s) to cloud.")
        pushNotification(
            if (lang == AppLang.ES) "Comandos sincronizados" else "Commands synced",
            "${commands.size} ${if (lang == AppLang.ES) "comandos" else "commands"}"
        )
    }

    fun updateAutoMod(config: AutoModConfig) {
        autoModConfig = config
        saveAutoMod()
    }

    fun deployAutoMod(config: AutoModConfig) {
        autoModConfig = config
        saveAutoMod()
        appendLog(LogLevel.SYSTEM, "automod", "AutoMod config updated")
        pushNotification(
            "AutoMod",
            if (lang == AppLang.ES) "Reglas de moderación desplegadas" else "Moderation rules deployed"
        )
    }

    fun toggleConsoleConnection() {
        isConsoleConnected = !isConsoleConnected
        appendLog(
            LogLevel.SYSTEM,
            "server",
            if (isConsoleConnected) "Connected to log stream. Awaiting bot events"
            else "Disconnected from log stream."
        )
    }

    fun toggleAutoScroll() {
        autoScroll = !autoScroll
    }

    fun clearLogs() {
        logs = emptyList()
    }

    fun addCustomChannel(
        categoryId: String,
        name: String,
        emoji: String,
        uppercase: Boolean,
        permission: ChannelPermission
    ) {
        val cleaned = name.trim().replace(Regex("\\s+"), "-")
        val formatted = if (uppercase) cleaned.uppercase() else cleaned.lowercase()
        val ch = TreeChannel(
            id = "custom-${System.currentTimeMillis()}",
            name = formatted,
            label = formatted,
            type = ChannelType.TEXT,
            icon = emoji.trim().ifEmpty { "#" },
            count = 1,
            permission = permission,
            isCustom = true
        )
        val existing = customChannelsByCat[categoryId].orEmpty()
        customChannelsByCat = customChannelsByCat + (categoryId to (existing + ch))
        saveCustomChannels()
        appendLog(LogLevel.INFO, "tree", "Created channel '$formatted' (${permission.id})")
        pushNotification(
            if (lang == AppLang.ES) "Canal creado: $formatted" else "Channel created: $formatted",
            permission.id
        )
    }

    fun musicAddTrack(query: String) {
        val cleaned = query.trim()
        if (cleaned.isEmpty()) return
        val isUrl = cleaned.startsWith("http://") || cleaned.startsWith("https://")
        val emojis = listOf("🎵", "🎶", "🎧", "🎸", "🎹")
        val title = if (isUrl) cleaned.substringAfterLast('/').replace('-', ' ').replace('_', ' ').ifBlank { cleaned } else cleaned
        val track = Track(
            id = "trk-${System.currentTimeMillis()}",
            title = title,
            artist = if (isUrl) "Stream Source" else "Requested Track",
            durationSeconds = 195,
            url = if (isUrl) cleaned else "",
            thumbnailEmoji = emojis.random()
        )
        if (musicState.currentTrack == null) {
            musicState = musicState.copy(playbackState = PlaybackState.PLAYING, currentTrack = track, progressSeconds = 0)
            startMusicTicker()
        } else {
            musicState = musicState.copy(queue = musicState.queue + track)
        }
        appendLog(LogLevel.INFO, "music", "Track added to queue \"${track.title}\"")
    }

    fun musicPlay() {
        if (musicState.currentTrack == null && musicState.queue.isNotEmpty()) {
            val next = musicState.queue.first()
            musicState = musicState.copy(
                playbackState = PlaybackState.PLAYING,
                currentTrack = next,
                progressSeconds = 0,
                queue = musicState.queue.drop(1)
            )
        } else if (musicState.currentTrack != null) {
            musicState = musicState.copy(playbackState = PlaybackState.PLAYING)
        }
        startMusicTicker()
        appendLog(LogLevel.INFO, "music", "Play command sent")
    }

    fun musicPause() {
        musicState = musicState.copy(playbackState = PlaybackState.PAUSED)
        musicJob?.cancel()
        appendLog(LogLevel.INFO, "music", "Playback paused")
    }

    fun musicStop() {
        musicState = musicState.copy(playbackState = PlaybackState.STOPPED, progressSeconds = 0)
        musicJob?.cancel()
        appendLog(LogLevel.INFO, "music", "Playback stopped")
    }

    fun musicSkip() {
        if (musicState.queue.isNotEmpty()) {
            val next = musicState.queue.first()
            musicState = musicState.copy(
                playbackState = PlaybackState.PLAYING,
                currentTrack = next,
                progressSeconds = 0,
                queue = musicState.queue.drop(1)
            )
            startMusicTicker()
        } else {
            musicState = MusicPlayerState()
            musicJob?.cancel()
        }
        appendLog(LogLevel.INFO, "music", "Skipped track")
    }

    private fun startMusicTicker() {
        musicJob?.cancel()
        musicJob = viewModelScope.launch {
            while (musicState.playbackState == PlaybackState.PLAYING && musicState.currentTrack != null) {
                delay(1000L)
                val track = musicState.currentTrack ?: break
                val next = musicState.progressSeconds + 1
                if (next >= track.durationSeconds) {
                    musicSkip()
                } else {
                    musicState = musicState.copy(progressSeconds = next)
                }
            }
        }
    }

    fun addNote(title: String, content: String) {
        val item = NoteItem(
            id = "note-${System.currentTimeMillis()}",
            title = title.trim().ifEmpty { if (lang == AppLang.ES) "Nota sin título" else "Untitled note" },
            content = content.trim(),
            updatedAt = System.currentTimeMillis()
        )
        notes = listOf(item) + notes
        saveNotes()
        pushNotification(if (lang == AppLang.ES) "Nota guardada" else "Note saved", item.title)
    }

    fun deleteNote(id: String) {
        notes = notes.filterNot { it.id == id }
        saveNotes()
    }

    fun sendOrionMessage(text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        messages = messages + ChatMessage(
            id = "u-${System.currentTimeMillis()}",
            role = MessageRole.USER,
            content = trimmed,
            timestamp = System.currentTimeMillis()
        )
        viewModelScope.launch {
            delay(450L)
            messages = messages + ChatMessage(
                id = "a-${System.currentTimeMillis()}",
                role = MessageRole.ASSISTANT,
                content = generateOrionResponse(trimmed, lang),
                timestamp = System.currentTimeMillis()
            )
        }
    }

    fun markAllNotificationsRead() {
        notifications = notifications.map { it.copy(read = true) }
    }

    fun clearNotifications() {
        notifications = emptyList()
    }

    fun resetAllDemoData() {
        bots = emptyList()
        activeBotId = null
        commands = emptyList()
        autoModConfig = AutoModConfig()
        musicState = MusicPlayerState()
        musicJob?.cancel()
        logs = emptyList()
        customChannelsByCat = emptyMap()
        notifications = emptyList()
        prefs.edit().clear().apply()
        prefs.edit().putString("lang", lang.code).apply()
    }

    fun appendLog(level: LogLevel, source: String, message: String) {
        val nextId = (logs.lastOrNull()?.id ?: -1L) + 1L
        val fmt = SimpleDateFormat("HH:mm:ss.SSS", Locale.US)
        val entry = LogEntry(nextId, fmt.format(Date()), level, source, message)
        logs = (logs + entry).takeLast(250)
    }

    private fun pushNotification(title: String, detail: String) {
        val fmt = SimpleDateFormat("HH:mm", Locale.US)
        val item = NotificationItem(
            id = "${System.currentTimeMillis()}",
            title = title,
            detail = detail,
            timestamp = fmt.format(Date())
        )
        notifications = (listOf(item) + notifications).take(20)
    }

    private fun specMetrics(spec: BotSpecialization): Triple<Int, Int, Int> = when (spec) {
        BotSpecialization.MODERATION -> Triple(4, 480, 36)
        BotSpecialization.MUSIC -> Triple(3, 310, 28)
        BotSpecialization.COMMUNITY -> Triple(5, 620, 34)
        BotSpecialization.ALL_IN_ONE -> Triple(8, 1240, 32)
    }

    private fun loadLang(): AppLang = AppLang.EN

    private fun saveBots() {
        val arr = JSONArray()
        bots.forEach { b ->
            arr.put(JSONObject().apply {
                put("id", b.id)
                put("botName", b.botName)
                put("applicationId", b.applicationId)
                put("specialization", b.specialization.name)
                put("messageContentIntent", b.messageContentIntent)
                put("isOnline", b.isOnline)
                put("serverCount", b.serverCount)
                put("memberCount", b.memberCount)
                put("uptimeFormatted", b.uptimeFormatted)
                put("ping", b.ping)
                put("createdAt", b.createdAt)
            })
        }
        prefs.edit().putString("bots", arr.toString()).apply()
    }

    private fun loadBots(): List<BotProfile> {
        val raw = prefs.getString("bots", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                BotProfile(
                    id = o.getString("id"),
                    botName = o.getString("botName"),
                    applicationId = o.optString("applicationId", ""),
                    specialization = runCatching {
                        BotSpecialization.valueOf(o.getString("specialization"))
                    }.getOrDefault(BotSpecialization.MODERATION),
                    messageContentIntent = o.optBoolean("messageContentIntent", false),
                    isOnline = o.optBoolean("isOnline", true),
                    serverCount = o.optInt("serverCount", 4),
                    memberCount = o.optInt("memberCount", 480),
                    uptimeFormatted = o.optString("uptimeFormatted", "1m"),
                    ping = o.optInt("ping", 36),
                    createdAt = o.optLong("createdAt", System.currentTimeMillis())
                )
            }
        }.getOrDefault(emptyList())
    }

    private fun saveCommands() {
        val arr = JSONArray()
        commands.forEach { c ->
            arr.put(JSONObject().apply {
                put("name", c.name)
                put("responseType", c.responseType.name)
                put("responseContent", c.responseContent)
            })
        }
        prefs.edit().putString("commands", arr.toString()).apply()
    }

    private fun loadCommands(): List<BotCommand> {
        val raw = prefs.getString("commands", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                BotCommand(
                    name = o.getString("name"),
                    responseType = runCatching {
                        ResponseType.valueOf(o.getString("responseType"))
                    }.getOrDefault(ResponseType.TEXT),
                    responseContent = o.optString("responseContent", "")
                )
            }
        }.getOrDefault(emptyList())
    }

    private fun saveAutoMod() {
        val o = JSONObject().apply {
            put("toxicityFilterEnabled", autoModConfig.toxicityFilterEnabled)
            put("toxicitySensitivity", autoModConfig.toxicitySensitivity.toDouble())
            put("toxicityAction", autoModConfig.toxicityAction.name)
            put("linkBlockingEnabled", autoModConfig.linkBlockingEnabled)
            put("allowWhitelistedLinks", autoModConfig.allowWhitelistedLinks)
            put("spamProtectionEnabled", autoModConfig.spamProtectionEnabled)
            put("spamMessageThreshold", autoModConfig.spamMessageThreshold)
            put("spamWindowSeconds", autoModConfig.spamWindowSeconds)
            put("spamMuteDurationMinutes", autoModConfig.spamMuteDurationMinutes)
        }
        prefs.edit().putString("automod", o.toString()).apply()
    }

    private fun loadAutoMod(): AutoModConfig {
        val raw = prefs.getString("automod", null) ?: return AutoModConfig()
        return runCatching {
            val o = JSONObject(raw)
            AutoModConfig(
                toxicityFilterEnabled = o.optBoolean("toxicityFilterEnabled", false),
                toxicitySensitivity = o.optDouble("toxicitySensitivity", 0.7).toFloat(),
                toxicityAction = runCatching {
                    ToxicityAction.valueOf(o.optString("toxicityAction", "DELETE"))
                }.getOrDefault(ToxicityAction.DELETE),
                linkBlockingEnabled = o.optBoolean("linkBlockingEnabled", false),
                allowWhitelistedLinks = o.optBoolean("allowWhitelistedLinks", true),
                spamProtectionEnabled = o.optBoolean("spamProtectionEnabled", false),
                spamMessageThreshold = o.optInt("spamMessageThreshold", 5),
                spamWindowSeconds = o.optInt("spamWindowSeconds", 10),
                spamMuteDurationMinutes = o.optInt("spamMuteDurationMinutes", 5)
            )
        }.getOrDefault(AutoModConfig())
    }

    private fun saveNotes() {
        val arr = JSONArray()
        notes.forEach { n ->
            arr.put(JSONObject().apply {
                put("id", n.id)
                put("title", n.title)
                put("content", n.content)
                put("updatedAt", n.updatedAt)
            })
        }
        prefs.edit().putString("notes", arr.toString()).apply()
    }

    private fun loadNotes(): List<NoteItem> {
        val raw = prefs.getString("notes", null)
        if (raw == null) {
            return listOf(
                NoteItem(
                    id = "note-1",
                    title = "Launch checklist",
                    content = "1. Create application in Discord Developer Portal\n2. Enable Message Content Intent if using AutoMod\n3. Configure starter commands in Command Builder",
                    updatedAt = System.currentTimeMillis()
                )
            )
        }
        return runCatching {
            val arr = JSONArray(raw)
            (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                NoteItem(
                    id = o.getString("id"),
                    title = o.getString("title"),
                    content = o.optString("content", ""),
                    updatedAt = o.optLong("updatedAt", System.currentTimeMillis())
                )
            }
        }.getOrDefault(emptyList())
    }

    private fun saveCustomChannels() {
        val root = JSONObject()
        customChannelsByCat.forEach { (catId, list) ->
            val arr = JSONArray()
            list.forEach { ch ->
                arr.put(JSONObject().apply {
                    put("id", ch.id)
                    put("name", ch.name)
                    put("label", ch.label)
                    put("icon", ch.icon)
                    put("permission", ch.permission?.name ?: ChannelPermission.PUBLIC.name)
                })
            }
            root.put(catId, arr)
        }
        prefs.edit().putString("custom_channels", root.toString()).apply()
    }

    private fun loadCustomChannels(): Map<String, List<TreeChannel>> {
        val raw = prefs.getString("custom_channels", null) ?: return emptyMap()
        return runCatching {
            val root = JSONObject(raw)
            val result = mutableMapOf<String, List<TreeChannel>>()
            val keys = root.keys()
            while (keys.hasNext()) {
                val catId = keys.next()
                val arr = root.getJSONArray(catId)
                result[catId] = (0 until arr.length()).map { i ->
                    val o = arr.getJSONObject(i)
                    TreeChannel(
                        id = o.getString("id"),
                        name = o.getString("name"),
                        type = ChannelType.TEXT,
                        label = o.optString("label", o.getString("name")),
                        count = 1,
                        icon = o.optString("icon", "#"),
                        permission = runCatching {
                            ChannelPermission.valueOf(o.optString("permission", "PUBLIC"))
                        }.getOrDefault(ChannelPermission.PUBLIC),
                        isCustom = true
                    )
                }
            }
            result
        }.getOrDefault(emptyMap())
    }

    private fun defaultMessages(): List<ChatMessage> = listOf(
        ChatMessage(
            id = "orion-welcome",
            role = MessageRole.ASSISTANT,
            content = "Orion online. Offline basic mode active. Ask me anything about your bot. ⚡",
            timestamp = System.currentTimeMillis()
        )
    )

    companion object {
        val BASE_CATEGORIES: List<TreeCategory> = listOf(
            TreeCategory(
                id = "inbox",
                name = "00. INBOX & CAPTURE",
                accentHex = 0xFF7C5CFF,
                initiallyExpanded = true,
                count = 12,
                channels = listOf(
                    TreeChannel("token-connect", "token-connect", ChannelType.TEXT, label = "Quick Capture", icon = "Q"),
                    TreeChannel("grid-origin", "grid-origin", ChannelType.VOICE, label = "Inbox Zero", icon = "Z")
                )
            ),
            TreeCategory(
                id = "organize",
                name = "01. ORGANIZE",
                accentHex = 0xFF5B8DEF,
                count = 24,
                channels = listOf(
                    TreeChannel("notes-hub", "notes-hub", ChannelType.TEXT, label = "Knowledge Management", count = 8, icon = "K"),
                    TreeChannel("obsidian", "obsidian", ChannelType.TEXT, label = "Obsidian", icon = "O"),
                    TreeChannel("notion", "notion", ChannelType.TEXT, label = "Notion", icon = "N"),
                    TreeChannel("auto-mod", "auto-mod", ChannelType.TEXT, label = "Task Management", count = 7, icon = "T"),
                    TreeChannel("auto-ban", "auto-ban", ChannelType.TEXT, isPro = true, label = "File Management", count = 9, icon = "F")
                )
            ),
            TreeCategory(
                id = "create",
                name = "02. CREATE",
                accentHex = 0xFF57F287,
                count = 32,
                channels = listOf(
                    TreeChannel("chat-ai", "chat-ai", ChannelType.TEXT, label = "Content Creation", count = 12, icon = "C"),
                    TreeChannel("summaries", "summaries", ChannelType.ANNOUNCEMENT, isPro = true, label = "Design & Visuals", count = 10, icon = "D"),
                    TreeChannel("writing", "writing", ChannelType.TEXT, label = "Writing", count = 6, icon = "W"),
                    TreeChannel("audio-notes", "audio-notes", ChannelType.VOICE, label = "Audio & Music", count = 4, icon = "M")
                )
            ),
            TreeCategory(
                id = "automate",
                name = "03. AUTOMATE",
                accentHex = 0xFFEB459E,
                count = 18,
                channels = listOf(
                    TreeChannel("orion-assistant", "orion-assistant", ChannelType.STAGE, isPro = true, label = "Automation Tools", count = 7, icon = "A"),
                    TreeChannel("music-player", "music-player", ChannelType.VOICE, label = "Integrations", count = 6, icon = "I"),
                    TreeChannel("scripts", "scripts", ChannelType.TEXT, label = "Scripting", count = 5, icon = "S")
                )
            ),
            TreeCategory(
                id = "develop",
                name = "04. DEVELOP",
                accentHex = 0xFF3BA55D,
                count = 26,
                channels = listOf(
                    TreeChannel("stats-dashboard", "stats-dashboard", ChannelType.TEXT, isPro = true, label = "Code Editors", count = 8, icon = "E"),
                    TreeChannel("playlists", "playlists", ChannelType.VOICE, label = "Frameworks", count = 7, icon = "F"),
                    TreeChannel("devtools", "devtools", ChannelType.TEXT, label = "Dev Tools", count = 11, icon = "T")
                )
            ),
            TreeCategory(
                id = "archive",
                name = "99. ARCHIVE",
                accentHex = 0xFF6B7280,
                count = 4,
                channels = listOf(
                    TreeChannel("settings", "settings", ChannelType.TEXT, label = "Archive", icon = "A")
                )
            )
        )
    }
}

fun isTokenFormatValid(token: String): Boolean {
    val regex = Regex("^[A-Za-z0-9_-]{24,}\\.[A-Za-z0-9_-]{4,9}\\.[A-Za-z0-9_-]{25,}$")
    return regex.matches(token.trim())
}

fun resolveChannelRoute(channelId: String): AppRoute = when (channelId) {
    "orion-assistant", "chat-ai", "notes-hub" -> AppRoute.DOUBT_ASSISTANT
    "stats-dashboard" -> AppRoute.STATS_DASHBOARD
    "music-player", "audio-notes" -> AppRoute.MUSIC_PLAYER
    "settings" -> AppRoute.SETTINGS
    "auto-mod", "auto-ban" -> AppRoute.AUTO_MOD
    "token-connect" -> AppRoute.BOT_CREATION
    "grid-origin" -> AppRoute.GRID_ORIGIN_LOADING
    "devtools", "scripts" -> AppRoute.COMMAND_BUILDER
    else -> AppRoute.TOOL_LIBRARY
}

fun generateOrionResponse(query: String, lang: AppLang): String {
    val q = query.lowercase()
    return when {
        q.contains("command") || q.contains("comando") || q.contains("slash") ->
            if (lang == AppLang.ES) "Abre **Command Builder**. Define nombre → tipo de respuesta (Texto, Embed, Meme) → contenido."
            else "Open **Command Builder**. Define name → response type → content."
        q.contains("mod") || q.contains("ban") || q.contains("mute") || q.contains("spam") ->
            if (lang == AppLang.ES) "**AutoMod** → Filtro de toxicidad con sensibilidad ajustable y acciones (Advertir → Eliminar → Silenciar → Banear)."
            else "**AutoMod** → Toxicity filter with adjustable sensitivity and actions (Warn → Delete → Mute → Ban)."
        q.contains("music") || q.contains("música") || q.contains("musica") || q.contains("play") ->
            if (lang == AppLang.ES) "**Reproductor de Música**: añade pistas por URL o nombre y controla la cola en tiempo real."
            else "**Music Player**: queue tracks by URL or name and control playback in real time."
        q.contains("deploy") || q.contains("bot") || q.contains("crear") ->
            if (lang == AppLang.ES) "1. Proyectos → ingresa nombre, ID de aplicación y Token\n2. Elige especialización\n3. Despliega y revisa The Tree."
            else "1. Projects → enter name, Application ID, and Token\n2. Pick specialization\n3. Deploy and inspect The Tree."
        q.contains("token") || q.contains("portal") ->
            if (lang == AppLang.ES) "Ve a Discord Developer Portal → Bot → Restablecer token. Grid valida el formato localmente y no guarda el token."
            else "Open Discord Developer Portal → Bot → Reset Token. Grid validates format locally and never stores your token."
        q.contains("canal") || q.contains("tree") || q.contains("árbol") ->
            if (lang == AppLang.ES) "En **The Tree** explora categorías o pulsa **+ Nuevo canal** para añadir canales con emoji y permisos."
            else "In **The Tree**, browse categories or tap **+ New Channel** to add custom channels."
        else ->
            if (lang == AppLang.ES) "Configuración de bot · Comandos · AutoMod · Música · The Tree · Notas — elige un tema o pregúntame directamente."
            else "Bot setup · Commands · AutoMod · Music · The Tree · Notes — ask about any module."
    }
}
