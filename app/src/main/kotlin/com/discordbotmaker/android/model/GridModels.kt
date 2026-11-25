package com.discordbotmaker.android.model

enum class AppRoute {
    SPLASH,
    GRID_ORIGIN_LOADING,
    DASHBOARD,
    TOOL_LIBRARY,
    SETTINGS,
    LIVE_CONSOLE,
    AUTO_MOD,
    COMMAND_BUILDER,
    BOT_CREATION,
    DOUBT_ASSISTANT,
    STATS_DASHBOARD,
    MUSIC_PLAYER
}

enum class AppLang(val code: String) {
    ES("es"),
    EN("en")
}

enum class BotSpecialization(val id: String) {
    MODERATION("moderation"),
    MUSIC("music"),
    COMMUNITY("community"),
    ALL_IN_ONE("all_in_one")
}

data class BotProfile(
    val id: String,
    val botName: String,
    val applicationId: String,
    val specialization: BotSpecialization,
    val messageContentIntent: Boolean,
    val isOnline: Boolean,
    val serverCount: Int,
    val memberCount: Int,
    val uptimeFormatted: String,
    val ping: Int,
    val createdAt: Long
)

data class BotStatus(
    val isOnline: Boolean = false,
    val botName: String = "",
    val serverCount: Int = 0,
    val memberCount: Int = 0,
    val uptimeFormatted: String = "-",
    val ping: Int = 0,
    val specialization: BotSpecialization? = null,
    val applicationId: String? = null,
    val messageContentIntent: Boolean = false,
    val discordUsername: String = "",
    val discordContact: String = "",
    val discordVerified: Boolean = false,
    val discordId: String = ""
)

enum class DeployStep { CONNECT, CONFIG, DEPLOY }

enum class ResponseType { TEXT, EMBED, RANDOM_MEME }

data class BotCommand(
    val name: String,
    val responseType: ResponseType,
    val responseContent: String
)

enum class ToxicityAction { WARN, DELETE, MUTE, BAN }

data class AutoModConfig(
    val toxicityFilterEnabled: Boolean = false,
    val toxicitySensitivity: Float = 0.7f,
    val toxicityAction: ToxicityAction = ToxicityAction.DELETE,
    val linkBlockingEnabled: Boolean = false,
    val allowWhitelistedLinks: Boolean = true,
    val spamProtectionEnabled: Boolean = false,
    val spamMessageThreshold: Int = 5,
    val spamWindowSeconds: Int = 10,
    val spamMuteDurationMinutes: Int = 5
)

enum class LogLevel { INFO, WARN, ERROR, DEBUG, SYSTEM }

data class LogEntry(
    val id: Long,
    val timestamp: String,
    val level: LogLevel,
    val source: String,
    val message: String
)

enum class ChannelType { TEXT, VOICE, ANNOUNCEMENT, STAGE }

enum class ChannelPermission(val id: String) {
    PUBLIC("public"),
    MEMBERS("members"),
    MODS("mods"),
    ADMIN("admin")
}

data class TreeChannel(
    val id: String,
    val name: String,
    val type: ChannelType,
    val isPro: Boolean = false,
    val label: String,
    val count: Int = 0,
    val icon: String,
    val permission: ChannelPermission? = null,
    val isCustom: Boolean = false
)

data class TreeCategory(
    val id: String,
    val name: String,
    val accentHex: Long,
    val channels: List<TreeChannel>,
    val initiallyExpanded: Boolean = false,
    val count: Int
)

data class ActivityDataPoint(
    val label: String,
    val value: Int
)

enum class PlaybackState { PLAYING, PAUSED, STOPPED }

data class Track(
    val id: String,
    val title: String,
    val artist: String,
    val durationSeconds: Int,
    val url: String = "",
    val thumbnailEmoji: String
)

data class MusicPlayerState(
    val playbackState: PlaybackState = PlaybackState.STOPPED,
    val currentTrack: Track? = null,
    val progressSeconds: Int = 0,
    val queue: List<Track> = emptyList()
)

enum class MessageRole { USER, ASSISTANT }

data class ChatMessage(
    val id: String,
    val role: MessageRole,
    val content: String,
    val timestamp: Long
)

data class NoteItem(
    val id: String,
    val title: String,
    val content: String,
    val updatedAt: Long
)

data class NotificationItem(
    val id: String,
    val title: String,
    val detail: String,
    val timestamp: String,
    val read: Boolean = false
)
