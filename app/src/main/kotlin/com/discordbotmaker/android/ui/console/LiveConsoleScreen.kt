package com.discordbotmaker.android.ui.console

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.LogEntry
import com.discordbotmaker.android.model.LogLevel
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun LiveConsoleScreen(
    lang: AppLang,
    logs: List<LogEntry>,
    isConnected: Boolean,
    autoScroll: Boolean,
    onToggleConnection: () -> Unit,
    onToggleAutoScroll: () -> Unit,
    onClearLogs: () -> Unit
) {
    var filter by remember { mutableStateOf<LogLevel?>(null) }
    val filtered = remember(logs, filter) {
        if (filter == null) logs else logs.filter { it.level == filter }
    }
    val listState = rememberLazyListState()

    LaunchedEffect(filtered.size, autoScroll) {
        if (autoScroll && filtered.isNotEmpty()) {
            listState.animateScrollToItem(filtered.lastIndex)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Button(
                    onClick = onToggleConnection,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isConnected) NeonColors.NeonRed.copy(alpha = 0.2f) else NeonColors.NeonGreen.copy(alpha = 0.2f)
                    )
                ) {
                    Text(
                        text = if (isConnected) (if (lang == AppLang.ES) "Desconectar" else "Disconnect")
                        else (if (lang == AppLang.ES) "Conectar stream" else "Connect Stream"),
                        color = if (isConnected) NeonColors.NeonRed else NeonColors.NeonGreen,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Auto", color = NeonColors.TextMuted, fontSize = 11.sp)
                    Checkbox(checked = autoScroll, onCheckedChange = { onToggleAutoScroll() })
                    IconButton(onClick = onClearLogs) {
                        Icon(Icons.Default.DeleteSweep, contentDescription = "Clear", tint = NeonColors.TextMuted)
                    }
                }
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(
                selected = filter == null,
                onClick = { filter = null },
                label = { Text("ALL", fontSize = 10.sp) }
            )
            listOf(LogLevel.INFO, LogLevel.WARN, LogLevel.SYSTEM).forEach { lvl ->
                FilterChip(
                    selected = filter == lvl,
                    onClick = { filter = lvl },
                    label = { Text(lvl.name, fontSize = 10.sp) }
                )
            }
        }

        Surface(
            shape = RoundedCornerShape(14.dp),
            color = NeonColors.InputBg,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
        ) {
            if (filtered.isEmpty()) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Text(
                        if (lang == AppLang.ES) "Esperando eventos del bot…" else "Awaiting bot events…",
                        color = NeonColors.TextDim,
                        fontFamily = FontFamily.Monospace,
                        fontSize = 12.sp
                    )
                }
            } else {
                LazyColumn(
                    state = listState,
                    modifier = Modifier.fillMaxSize().padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    items(filtered, key = { it.id }) { entry ->
                        val lvlColor = when (entry.level) {
                            LogLevel.INFO -> NeonColors.NeonGreen
                            LogLevel.WARN -> NeonColors.NeonAmber
                            LogLevel.ERROR -> NeonColors.NeonRed
                            LogLevel.SYSTEM -> NeonColors.NeonCyan
                            LogLevel.DEBUG -> NeonColors.BrandVioletLight
                        }
                        Text(
                            text = "[${entry.timestamp}] [${entry.level.name}] ${entry.source}: ${entry.message}",
                            color = lvlColor,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 11.sp,
                            lineHeight = 16.sp
                        )
                    }
                }
            }
        }
        Spacer(Modifier.height(64.dp))
    }
}
