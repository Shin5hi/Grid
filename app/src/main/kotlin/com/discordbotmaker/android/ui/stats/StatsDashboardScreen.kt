package com.discordbotmaker.android.ui.stats

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.ActivityDataPoint
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.BotStatus
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun StatsDashboardScreen(
    lang: AppLang,
    botStatus: BotStatus,
    activeCommands: Int,
    activityData: List<ActivityDataPoint>
) {
    val maxVal = (activityData.maxOfOrNull { it.value } ?: 1).coerceAtLeast(1)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            if (lang == AppLang.ES) "ESTADÍSTICAS DEL BOT" else "BOT STATISTICS",
            color = NeonColors.NeonCyan,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp
        )

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            MetricBox(if (lang == AppLang.ES) "Servidores" else "Servers", botStatus.serverCount.toString(), Modifier.weight(1f))
            MetricBox(if (lang == AppLang.ES) "Usuarios" else "Users", botStatus.memberCount.toString(), Modifier.weight(1f))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            MetricBox(if (lang == AppLang.ES) "Comandos" else "Commands", activeCommands.toString(), Modifier.weight(1f))
            MetricBox(if (lang == AppLang.ES) "Activo" else "Uptime", botStatus.uptimeFormatted, Modifier.weight(1f))
        }

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    if (lang == AppLang.ES) "Actividad semanal (comandos)" else "Weekly Command Activity",
                    color = NeonColors.TextPrimary,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 14.sp
                )
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(160.dp)
                ) {
                    val count = activityData.size.coerceAtLeast(1)
                    val slotW = size.width / count
                    val barW = slotW * 0.5f
                    activityData.forEachIndexed { idx, pt ->
                        val ratio = pt.value.toFloat() / maxVal.toFloat()
                        val barH = size.height * ratio
                        val x = idx * slotW + (slotW - barW) / 2f
                        drawRoundRect(
                            color = NeonColors.BrandViolet,
                            topLeft = Offset(x, size.height - barH),
                            size = Size(barW, barH),
                            cornerRadius = CornerRadius(6.dp.toPx())
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceAround
                ) {
                    activityData.forEach { pt ->
                        Text(pt.label, color = NeonColors.TextDim, fontSize = 11.sp)
                    }
                }
            }
        }
        Spacer(Modifier.height(72.dp))
    }
}

@Composable
private fun MetricBox(label: String, value: String, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = NeonColors.Surface,
        border = BorderStroke(1.dp, NeonColors.Border)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(label, color = NeonColors.TextMuted, fontSize = 12.sp)
            Spacer(Modifier.height(6.dp))
            Text(value, color = NeonColors.TextPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }
    }
}
