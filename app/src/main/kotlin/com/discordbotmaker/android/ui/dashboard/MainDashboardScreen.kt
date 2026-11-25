package com.discordbotmaker.android.ui.dashboard

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.AppRoute
import com.discordbotmaker.android.model.BotProfile
import com.discordbotmaker.android.model.BotStatus
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun MainDashboardScreen(
    lang: AppLang,
    botStatus: BotStatus,
    bots: List<BotProfile>,
    onSelectBot: (String) -> Unit,
    onToggleOnline: () -> Unit,
    onNavigate: (AppRoute) -> Unit
) {
    val hasBot = botStatus.botName.isNotBlank()
    var dropdownExpanded by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        // BOT OVERVIEW
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(18.dp))
                .background(NeonColors.Surface)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                if (lang == AppLang.ES) "RESUMEN DEL BOT" else "BOT OVERVIEW",
                color = NeonColors.TextDim,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.sp
            )
            Text(
                text = botStatus.botName.ifBlank {
                    if (lang == AppLang.ES) "Sin bot seleccionado" else "No bot selected"
                },
                color = NeonColors.TextPrimary,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold
            )
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = if (botStatus.isOnline) {
                        if (lang == AppLang.ES) "En línea" else "Online"
                    } else "Offline",
                    color = if (botStatus.isOnline) NeonColors.OnlineGreen else NeonColors.TextDim,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
                if (botStatus.discordUsername.isNotBlank()) {
                    Text("·", color = NeonColors.TextDim)
                    Text(
                        "Discord: ${botStatus.discordUsername}",
                        color = NeonColors.BrandVioletLight,
                        fontSize = 12.sp
                    )
                }
                botStatus.specialization?.let {
                    Text("·", color = NeonColors.TextDim)
                    Text(it.id.replace('_', ' '), color = NeonColors.TextMuted, fontSize = 13.sp)
                }
            }
            Text(
                text = if (hasBot) {
                    if (lang == AppLang.ES) "Estado y métricas en tiempo real de este bot."
                    else "Status and live metrics for this bot."
                } else {
                    if (lang == AppLang.ES) "Crea o selecciona un bot en Proyectos para ver su panel."
                    else "Create or select a bot under Projects to populate this panel."
                },
                color = NeonColors.TextMuted,
                fontSize = 13.sp
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (bots.size > 1) {
                    Box {
                        OutlinedButton(
                            onClick = { dropdownExpanded = true },
                            border = BorderStroke(1.dp, NeonColors.Border)
                        ) {
                            Text(botStatus.botName, color = NeonColors.TextPrimary, fontSize = 12.sp)
                            Icon(Icons.Default.ArrowDropDown, contentDescription = null, tint = NeonColors.TextMuted)
                        }
                        DropdownMenu(
                            expanded = dropdownExpanded,
                            onDismissRequest = { dropdownExpanded = false }
                        ) {
                            bots.forEach { bot ->
                                DropdownMenuItem(
                                    text = { Text(bot.botName) },
                                    onClick = {
                                        onSelectBot(bot.id)
                                        dropdownExpanded = false
                                    }
                                )
                            }
                        }
                    }
                }
                if (hasBot) {
                    OutlinedButton(
                        onClick = onToggleOnline,
                        border = BorderStroke(
                            1.dp,
                            if (botStatus.isOnline) NeonColors.NeonRed.copy(alpha = 0.5f)
                            else NeonColors.OnlineGreen.copy(alpha = 0.5f)
                        ),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = if (botStatus.isOnline) NeonColors.NeonRed.copy(alpha = 0.1f)
                            else NeonColors.OnlineGreen.copy(alpha = 0.1f)
                        )
                    ) {
                        Icon(
                            Icons.Default.PowerSettingsNew,
                            contentDescription = null,
                            tint = if (botStatus.isOnline) NeonColors.NeonRed else NeonColors.OnlineGreen,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            text = if (botStatus.isOnline) {
                                if (lang == AppLang.ES) "Desconectar" else "Go Offline"
                            } else {
                                if (lang == AppLang.ES) "Conectar" else "Go Online"
                            },
                            color = if (botStatus.isOnline) NeonColors.NeonRed else NeonColors.OnlineGreen,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                } else {
                    Button(
                        onClick = { onNavigate(AppRoute.BOT_CREATION) },
                        colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                    ) {
                        Text(
                            if (lang == AppLang.ES) "Crear primer bot" else "Create First Bot",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }

        // SMART SUMMARY (2x2 grid)
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                if (lang == AppLang.ES) "RESUMEN INTELIGENTE" else "SMART SUMMARY",
                color = NeonColors.TextDim,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.sp
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatTile(
                    title = if (lang == AppLang.ES) "Servidores" else "Servers",
                    value = botStatus.serverCount.toString(),
                    icon = Icons.Default.Tag,
                    tint = NeonColors.BrandViolet,
                    modifier = Modifier.weight(1f)
                )
                StatTile(
                    title = if (lang == AppLang.ES) "Miembros" else "Members",
                    value = botStatus.memberCount.toString(),
                    icon = Icons.Default.Group,
                    tint = NeonColors.BrandViolet,
                    modifier = Modifier.weight(1f)
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatTile(
                    title = if (lang == AppLang.ES) "Tiempo activo" else "Uptime",
                    value = botStatus.uptimeFormatted,
                    icon = Icons.Default.Schedule,
                    tint = NeonColors.StatBlue,
                    modifier = Modifier.weight(1f)
                )
                StatTile(
                    title = "Ping",
                    value = if (botStatus.ping > 0) "${botStatus.ping} ms" else "—",
                    icon = Icons.Default.Wifi,
                    tint = NeonColors.StatBlue,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // QUICK ACCESS
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    if (lang == AppLang.ES) "ACCESO RÁPIDO" else "QUICK ACCESS",
                    color = NeonColors.TextDim,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.sp
                )
                Text(
                    text = if (lang == AppLang.ES) "Ver todo" else "View all",
                    color = NeonColors.BrandViolet,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.clickable { onNavigate(AppRoute.TOOL_LIBRARY) }
                )
            }

            QuickAccessCard(
                title = if (lang == AppLang.ES) "Consola en vivo" else "Live Console",
                subtitle = if (lang == AppLang.ES) "Ver eventos y registros del bot" else "View bot events and logs",
                icon = Icons.Default.Terminal,
                onClick = { onNavigate(AppRoute.LIVE_CONSOLE) }
            )
            QuickAccessCard(
                title = "AutoMod",
                subtitle = if (lang == AppLang.ES) "Revisar reglas de moderación" else "Review moderation settings",
                icon = Icons.Default.Shield,
                onClick = { onNavigate(AppRoute.AUTO_MOD) }
            )
            QuickAccessCard(
                title = if (lang == AppLang.ES) "Comandos" else "Commands",
                subtitle = if (lang == AppLang.ES) "Gestionar comandos del bot" else "Manage bot commands",
                icon = Icons.Default.Code,
                onClick = { onNavigate(AppRoute.COMMAND_BUILDER) }
            )
            QuickAccessCard(
                title = if (lang == AppLang.ES) "Lanzar bot" else "Bot Launch",
                subtitle = if (lang == AppLang.ES) "Crear o conectar un bot" else "Create or connect a bot",
                icon = Icons.Default.RocketLaunch,
                onClick = { onNavigate(AppRoute.BOT_CREATION) }
            )
        }
        Spacer(Modifier.height(72.dp))
    }
}

@Composable
private fun StatTile(
    title: String,
    value: String,
    icon: ImageVector,
    tint: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = NeonColors.Surface,
        border = BorderStroke(1.dp, NeonColors.Border)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(title, color = NeonColors.TextMuted, fontSize = 12.sp)
                Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(16.dp))
            }
            Spacer(Modifier.height(8.dp))
            Text(value, color = NeonColors.TextPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun QuickAccessCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        color = NeonColors.Surface,
        border = BorderStroke(1.dp, NeonColors.Border),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(NeonColors.SurfaceElevated),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = NeonColors.BrandVioletLight, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(title, color = NeonColors.TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(subtitle, color = NeonColors.TextMuted, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = NeonColors.TextDim)
        }
    }
}
