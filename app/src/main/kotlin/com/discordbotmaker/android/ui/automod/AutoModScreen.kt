package com.discordbotmaker.android.ui.automod

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.AutoModConfig
import com.discordbotmaker.android.model.ToxicityAction
import com.discordbotmaker.android.ui.theme.NeonColors
import kotlin.math.roundToInt

@Composable
fun AutoModScreen(
    lang: AppLang,
    config: AutoModConfig,
    onConfigChanged: (AutoModConfig) -> Unit,
    onDeployConfig: (AutoModConfig) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            "AUTOMOD SHIELD",
            color = NeonColors.NeonPink,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp
        )

        // Toxicity Filter
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (lang == AppLang.ES) "Filtro de toxicidad" else "Toxicity Filter",
                        color = NeonColors.TextPrimary,
                        fontWeight = FontWeight.SemiBold
                    )
                    Switch(
                        checked = config.toxicityFilterEnabled,
                        onCheckedChange = { onConfigChanged(config.copy(toxicityFilterEnabled = it)) }
                    )
                }
                Text(
                    "${if (lang == AppLang.ES) "Sensibilidad" else "Sensitivity"}: ${(config.toxicitySensitivity * 100).roundToInt()}%",
                    color = NeonColors.TextMuted,
                    fontSize = 12.sp
                )
                Slider(
                    value = config.toxicitySensitivity,
                    onValueChange = { onConfigChanged(config.copy(toxicitySensitivity = it)) },
                    valueRange = 0.1f..1f
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    ToxicityAction.entries.forEach { act ->
                        FilterChip(
                            selected = config.toxicityAction == act,
                            onClick = { onConfigChanged(config.copy(toxicityAction = act)) },
                            label = { Text(act.name, fontSize = 10.sp) }
                        )
                    }
                }
            }
        }

        // Link Blocking
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (lang == AppLang.ES) "Bloqueo de enlaces" else "Link Blocking",
                        color = NeonColors.TextPrimary,
                        fontWeight = FontWeight.SemiBold
                    )
                    Switch(
                        checked = config.linkBlockingEnabled,
                        onCheckedChange = { onConfigChanged(config.copy(linkBlockingEnabled = it)) }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (lang == AppLang.ES) "Permitir enlaces en lista blanca" else "Allow whitelisted links",
                        color = NeonColors.TextMuted,
                        fontSize = 12.sp
                    )
                    Checkbox(
                        checked = config.allowWhitelistedLinks,
                        onCheckedChange = { onConfigChanged(config.copy(allowWhitelistedLinks = it)) }
                    )
                }
            }
        }

        // Anti-Spam
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (lang == AppLang.ES) "Protección anti-spam" else "Spam Protection",
                        color = NeonColors.TextPrimary,
                        fontWeight = FontWeight.SemiBold
                    )
                    Switch(
                        checked = config.spamProtectionEnabled,
                        onCheckedChange = { onConfigChanged(config.copy(spamProtectionEnabled = it)) }
                    )
                }
                Text(
                    "${if (lang == AppLang.ES) "Umbral" else "Threshold"}: ${config.spamMessageThreshold} msgs / ${config.spamWindowSeconds}s",
                    color = NeonColors.TextMuted,
                    fontSize = 12.sp
                )
                Slider(
                    value = config.spamMessageThreshold.toFloat(),
                    onValueChange = { onConfigChanged(config.copy(spamMessageThreshold = it.roundToInt())) },
                    valueRange = 2f..20f
                )
            }
        }

        Button(
            onClick = { onDeployConfig(config) },
            colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet),
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text(
                if (lang == AppLang.ES) "Desplegar reglas AutoMod" else "Deploy AutoMod Rules",
                fontWeight = FontWeight.Bold
            )
        }
        Spacer(Modifier.height(72.dp))
    }
}
