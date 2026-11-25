package com.discordbotmaker.android.ui.navigation

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.AppRoute
import com.discordbotmaker.android.state.GridViewModel
import com.discordbotmaker.android.state.resolveChannelRoute
import com.discordbotmaker.android.ui.automod.AutoModScreen
import com.discordbotmaker.android.ui.commands.CommandBuilderScreen
import com.discordbotmaker.android.ui.components.GridLogo
import com.discordbotmaker.android.ui.components.OrionBubble
import com.discordbotmaker.android.ui.console.LiveConsoleScreen
import com.discordbotmaker.android.ui.dashboard.MainDashboardScreen
import com.discordbotmaker.android.ui.doubt.DoubtAssistantScreen
import com.discordbotmaker.android.ui.launch.BotCreationScreen
import com.discordbotmaker.android.ui.library.ToolLibraryScreen
import com.discordbotmaker.android.ui.music.MusicPlayerScreen
import com.discordbotmaker.android.ui.settings.SettingsScreen
import com.discordbotmaker.android.ui.splash.OriginLoadingScreen
import com.discordbotmaker.android.ui.stats.StatsDashboardScreen
import com.discordbotmaker.android.ui.theme.NeonColors

private val SUB_ROUTES = setOf(
    AppRoute.LIVE_CONSOLE,
    AppRoute.AUTO_MOD,
    AppRoute.COMMAND_BUILDER,
    AppRoute.STATS_DASHBOARD,
    AppRoute.MUSIC_PLAYER
)

@Composable
fun AppNavigation(
    deepLinkUri: android.net.Uri? = null,
    onConsumeDeepLink: () -> Unit = {},
    vm: GridViewModel = viewModel()
) {
    var currentRoute by remember { mutableStateOf(AppRoute.SPLASH) }
    var searchOpen by remember { mutableStateOf(false) }
    var notificationsOpen by remember { mutableStateOf(false) }

    if (currentRoute == AppRoute.SPLASH || currentRoute == AppRoute.GRID_ORIGIN_LOADING) {
        OriginLoadingScreen(
            lang = vm.lang,
            initialUsername = vm.discordUsername,
            initialContact = vm.discordContact,
            initialVerified = vm.discordVerified,
            initialDiscordId = vm.discordId,
            deepLinkUri = deepLinkUri,
            onConsumeDeepLink = onConsumeDeepLink,
            onComplete = { username, contact, verified, discordId ->
                vm.saveDiscordAccount(username, contact, verified, discordId)
                currentRoute = AppRoute.DASHBOARD
            }
        )
        return
    }

    val isSubRoute = currentRoute in SUB_ROUTES
    val unread = vm.notifications.count { !it.read }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NeonColors.Background)
    ) {
        Scaffold(
            containerColor = NeonColors.Background,
            topBar = {
                Surface(color = NeonColors.Sidebar, tonalElevation = 0.dp) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .height(54.dp)
                            .padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .clickable { currentRoute = AppRoute.DASHBOARD }
                                    .padding(horizontal = 4.dp, vertical = 4.dp)
                            ) {
                                GridLogo(size = 24.dp)
                                Spacer(Modifier.width(8.dp))
                                Text("Grid", color = NeonColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                            }
                            if (isSubRoute) {
                                IconButton(onClick = { currentRoute = AppRoute.DASHBOARD }) {
                                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = NeonColors.TextSecondary)
                                }
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            IconButton(onClick = { searchOpen = true }) {
                                Icon(Icons.Default.Search, contentDescription = "Search", tint = NeonColors.TextMuted)
                            }
                            BadgedBox(
                                badge = {
                                    if (unread > 0) {
                                        Badge(containerColor = NeonColors.BrandViolet) {
                                            Text(unread.toString(), color = Color.White, fontSize = 9.sp)
                                        }
                                    }
                                }
                            ) {
                                IconButton(onClick = {
                                    notificationsOpen = true
                                    if (unread > 0) vm.markAllNotificationsRead()
                                }) {
                                    Icon(Icons.Default.Notifications, contentDescription = "Notifications", tint = NeonColors.TextMuted)
                                }
                            }
                            Button(
                                onClick = { currentRoute = AppRoute.BOT_CREATION },
                                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier.height(34.dp)
                            ) {
                                Text(if (vm.lang == AppLang.ES) "+ Bot" else "+ Bot", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            },
            bottomBar = {
                NavigationBar(containerColor = NeonColors.Sidebar) {
                    val items = listOf(
                        Triple(AppRoute.DASHBOARD, if (vm.lang == AppLang.ES) "Inicio" else "Home", Icons.Default.Home),
                        Triple(AppRoute.BOT_CREATION, if (vm.lang == AppLang.ES) "Proyectos" else "Projects", Icons.Default.Folder),
                        Triple(AppRoute.TOOL_LIBRARY, "The Tree", Icons.Default.AccountTree),
                        Triple(AppRoute.DOUBT_ASSISTANT, if (vm.lang == AppLang.ES) "Notas" else "Notes", Icons.AutoMirrored.Filled.MenuBook),
                        Triple(AppRoute.SETTINGS, if (vm.lang == AppLang.ES) "Ajustes" else "Settings", Icons.Default.Settings)
                    )
                    items.forEach { (route, label, icon) ->
                        val selected = currentRoute == route
                        NavigationBarItem(
                            selected = selected,
                            onClick = { currentRoute = route },
                            icon = { Icon(icon, contentDescription = label) },
                            label = { Text(label, fontSize = 10.sp, maxLines = 1) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = NeonColors.BrandViolet,
                                selectedTextColor = NeonColors.BrandViolet,
                                unselectedIconColor = NeonColors.TextDim,
                                unselectedTextColor = NeonColors.TextDim,
                                indicatorColor = NeonColors.BrandViolet.copy(alpha = 0.16f)
                            )
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (currentRoute) {
                    AppRoute.DASHBOARD -> MainDashboardScreen(
                        lang = vm.lang,
                        botStatus = vm.botStatus,
                        bots = vm.bots,
                        onSelectBot = vm.let { { id -> it.selectBot(id) } },
                        onToggleOnline = { vm.toggleBotOnline() },
                        onNavigate = { currentRoute = it }
                    )
                    AppRoute.BOT_CREATION -> BotCreationScreen(
                        lang = vm.lang,
                        bots = vm.bots,
                        activeBotId = vm.activeBot?.id,
                        onDeploy = { t, n, id, s, i -> vm.deployBot(t, n, id, s, i) },
                        onSelectBot = { vm.selectBot(it) },
                        onDeleteBot = { vm.deleteBot(it) },
                        onOpenDashboard = { currentRoute = AppRoute.DASHBOARD }
                    )
                    AppRoute.TOOL_LIBRARY -> ToolLibraryScreen(
                        lang = vm.lang,
                        categories = vm.treeCategories,
                        onChannelSelected = { ch -> currentRoute = resolveChannelRoute(ch) },
                        onAddChannel = { cat, n, em, up, perm -> vm.addCustomChannel(cat, n, em, up, perm) }
                    )
                    AppRoute.COMMAND_BUILDER -> CommandBuilderScreen(
                        lang = vm.lang,
                        commands = vm.commands,
                        onSaveCommand = { cmd, orig -> vm.saveCommand(cmd, orig) },
                        onDeleteCommand = { vm.deleteCommand(it) },
                        onSyncCloud = { vm.syncCommandsToCloud() }
                    )
                    AppRoute.AUTO_MOD -> AutoModScreen(
                        lang = vm.lang,
                        config = vm.autoModConfig,
                        onConfigChanged = { vm.updateAutoMod(it) },
                        onDeployConfig = { vm.deployAutoMod(it) }
                    )
                    AppRoute.LIVE_CONSOLE -> LiveConsoleScreen(
                        lang = vm.lang,
                        logs = vm.logs,
                        isConnected = vm.isConsoleConnected,
                        autoScroll = vm.autoScroll,
                        onToggleConnection = { vm.toggleConsoleConnection() },
                        onToggleAutoScroll = { vm.toggleAutoScroll() },
                        onClearLogs = { vm.clearLogs() }
                    )
                    AppRoute.STATS_DASHBOARD -> StatsDashboardScreen(
                        lang = vm.lang,
                        botStatus = vm.botStatus,
                        activeCommands = vm.commands.size,
                        activityData = vm.activityData
                    )
                    AppRoute.MUSIC_PLAYER -> MusicPlayerScreen(
                        lang = vm.lang,
                        state = vm.musicState,
                        onPlay = { vm.musicPlay() },
                        onPause = { vm.musicPause() },
                        onSkip = { vm.musicSkip() },
                        onStop = { vm.musicStop() },
                        onAddTrack = { vm.musicAddTrack(it) }
                    )
                    AppRoute.DOUBT_ASSISTANT -> DoubtAssistantScreen(
                        lang = vm.lang,
                        messages = vm.messages,
                        notes = vm.notes,
                        onSendMessage = { vm.sendOrionMessage(it) },
                        onAddNote = { t, b -> vm.addNote(t, b) },
                        onDeleteNote = { vm.deleteNote(it) }
                    )
                    AppRoute.SETTINGS -> SettingsScreen(
                        onOpenCovers = { currentRoute = AppRoute.GRID_ORIGIN_LOADING },
                        onResetDemoData = { vm.resetAllDemoData() }
                    )
                    else -> Unit
                }
            }
        }

        if (currentRoute != AppRoute.DOUBT_ASSISTANT) {
            OrionBubble(
                lang = vm.lang,
                currentRoute = currentRoute,
                bots = vm.bots,
                onOpenFullAssistant = { currentRoute = AppRoute.DOUBT_ASSISTANT },
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .navigationBarsPadding()
                    .padding(end = 16.dp, bottom = 84.dp)
            )
        }
    }

    if (searchOpen) {
        var q by remember { mutableStateOf("") }
        val quickTargets = listOf(
            "Live Console" to AppRoute.LIVE_CONSOLE,
            "AutoMod" to AppRoute.AUTO_MOD,
            "Command Builder" to AppRoute.COMMAND_BUILDER,
            "Stats Dashboard" to AppRoute.STATS_DASHBOARD,
            "Music Player" to AppRoute.MUSIC_PLAYER,
            "The Tree" to AppRoute.TOOL_LIBRARY,
            "Orión & Notes" to AppRoute.DOUBT_ASSISTANT
        ).filter { q.isBlank() || it.first.contains(q, ignoreCase = true) }

        AlertDialog(
            onDismissRequest = { searchOpen = false },
            containerColor = NeonColors.Surface,
            title = { Text(if (vm.lang == AppLang.ES) "Buscar módulos" else "Search Modules") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = q,
                        onValueChange = { q = it },
                        placeholder = { Text(if (vm.lang == AppLang.ES) "Escribe para filtrar…" else "Type to filter…") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    quickTargets.forEach { (label, route) ->
                        Surface(
                            onClick = {
                                currentRoute = route
                                searchOpen = false
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = NeonColors.SurfaceElevated,
                            border = BorderStroke(1.dp, NeonColors.Border),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(label, color = NeonColors.TextPrimary, modifier = Modifier.padding(10.dp), fontSize = 13.sp)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { searchOpen = false }) { Text("Cerrar") }
            }
        )
    }

    if (notificationsOpen) {
        AlertDialog(
            onDismissRequest = { notificationsOpen = false },
            containerColor = NeonColors.Surface,
            title = { Text(if (vm.lang == AppLang.ES) "Notificaciones" else "Notifications") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (vm.notifications.isEmpty()) {
                        Text(
                            if (vm.lang == AppLang.ES) "Sin notificaciones recientes." else "No recent notifications.",
                            color = NeonColors.TextDim,
                            fontSize = 13.sp
                        )
                    } else {
                        vm.notifications.take(8).forEach { n ->
                            Column {
                                Text("${n.title} · ${n.timestamp}", color = NeonColors.TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                Text(n.detail, color = NeonColors.TextMuted, fontSize = 12.sp)
                            }
                            HorizontalDivider(color = NeonColors.Border)
                        }
                    }
                }
            },
            confirmButton = {
                if (vm.notifications.isNotEmpty()) {
                    TextButton(onClick = { vm.clearNotifications() }) {
                        Text(if (vm.lang == AppLang.ES) "Limpiar" else "Clear")
                    }
                }
                TextButton(onClick = { notificationsOpen = false }) {
                    Text(if (vm.lang == AppLang.ES) "Cerrar" else "Close")
                }
            }
        )
    }
}
