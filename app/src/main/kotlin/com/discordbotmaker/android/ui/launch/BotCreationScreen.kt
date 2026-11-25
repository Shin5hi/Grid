package com.discordbotmaker.android.ui.launch

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.*
import com.discordbotmaker.android.state.isTokenFormatValid
import com.discordbotmaker.android.ui.theme.NeonColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun BotCreationScreen(
    lang: AppLang,
    bots: List<BotProfile>,
    activeBotId: String?,
    onDeploy: (token: String, botName: String, applicationId: String, spec: BotSpecialization, intent: Boolean) -> Unit,
    onSelectBot: (String) -> Unit,
    onDeleteBot: (String) -> Unit,
    onOpenDashboard: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()

    var step by remember { mutableStateOf(DeployStep.CONNECT) }
    var botName by remember { mutableStateOf("") }
    var applicationId by remember { mutableStateOf("") }
    var token by remember { mutableStateOf("") }
    var showToken by remember { mutableStateOf(false) }
    var specialization by remember { mutableStateOf(BotSpecialization.MODERATION) }
    var messageContentIntent by remember { mutableStateOf(false) }
    var isDeploying by remember { mutableStateOf(false) }
    var deployComplete by remember { mutableStateOf(false) }
    var copiedInvite by remember { mutableStateOf(false) }

    val tokenValid = remember(token) { isTokenFormatValid(token) }
    val appIdValid = remember(applicationId) { Regex("^\\d{17,20}$").matches(applicationId.trim()) }
    val oauthUrl = remember(applicationId, appIdValid, specialization) {
        if (!appIdValid) "" else {
            val perm = when (specialization) {
                BotSpecialization.MODERATION -> 8L
                BotSpecialization.MUSIC -> 36700160L
                else -> 274877975552L
            }
            "https://discord.com/oauth2/authorize?client_id=${applicationId.trim()}&scope=bot%20applications.commands&permissions=$perm"
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.SurfaceAlt,
            border = BorderStroke(1.dp, NeonColors.BorderAlt),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    if (lang == AppLang.ES) "NUEVO BOT · LANZAMIENTO" else "BOT LAUNCH",
                    color = NeonColors.NeonCyan,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    if (lang == AppLang.ES) "Conecta tu token de Discord, configura su especialización y despliega."
                    else "Connect your Discord token, configure specialization, and deploy.",
                    color = NeonColors.TextSecondary,
                    fontSize = 12.sp
                )
                OutlinedButton(
                    onClick = {
                        runCatching {
                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://discord.com/developers/applications")))
                        }
                    },
                    border = BorderStroke(1.dp, NeonColors.BorderAlt)
                ) {
                    Text(
                        if (lang == AppLang.ES) "Abrir Developer Portal" else "Open Developer Portal",
                        color = NeonColors.NeonCyan,
                        fontSize = 12.sp
                    )
                    Spacer(Modifier.width(6.dp))
                    Icon(Icons.AutoMirrored.Filled.OpenInNew, contentDescription = null, tint = NeonColors.NeonCyan, modifier = Modifier.size(14.dp))
                }
            }
        }

        // Step Progress
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            val steps = listOf(
                Triple(DeployStep.CONNECT, if (lang == AppLang.ES) "Conectar" else "Connect", Icons.Default.Key),
                Triple(DeployStep.CONFIG, if (lang == AppLang.ES) "Configurar" else "Config", Icons.Default.Settings),
                Triple(DeployStep.DEPLOY, if (lang == AppLang.ES) "Desplegar" else "Deploy", Icons.Default.RocketLaunch)
            )
            steps.forEachIndexed { idx, (s, label, icon) ->
                val done = s.ordinal < step.ordinal || (s == DeployStep.DEPLOY && deployComplete)
                val active = s == step && !deployComplete
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(
                                when {
                                    done -> NeonColors.NeonGreen.copy(alpha = 0.2f)
                                    active -> NeonColors.NeonCyan.copy(alpha = 0.15f)
                                    else -> NeonColors.SurfaceAlt
                                }
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (done) Icons.Default.Check else icon,
                            contentDescription = null,
                            tint = when {
                                done -> NeonColors.NeonGreen
                                active -> NeonColors.NeonCyan
                                else -> NeonColors.TextDim
                            },
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        label,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (done) NeonColors.NeonGreen else if (active) NeonColors.NeonCyan else NeonColors.TextDim
                    )
                }
                if (idx < 2) {
                    HorizontalDivider(
                        modifier = Modifier.width(24.dp),
                        color = if (s.ordinal < step.ordinal) NeonColors.NeonGreen else NeonColors.BorderAlt
                    )
                }
            }
        }

        // Wizard Step Card
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.SurfaceAlt,
            border = BorderStroke(1.dp, NeonColors.BorderAlt),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                when (step) {
                    DeployStep.CONNECT -> {
                        Text(
                            if (lang == AppLang.ES) "TOKEN DE DISCORD" else "DISCORD BOT TOKEN",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = NeonColors.TextSecondary
                        )
                        OutlinedTextField(
                            value = token,
                            onValueChange = { token = it },
                            placeholder = { Text("NzM4NTk3…", fontFamily = FontFamily.Monospace) },
                            visualTransformation = if (showToken) VisualTransformation.None else PasswordVisualTransformation(),
                            trailingIcon = {
                                IconButton(onClick = { showToken = !showToken }) {
                                    Icon(
                                        if (showToken) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = "Toggle visibility"
                                    )
                                }
                            },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = when {
                                    token.isEmpty() -> if (lang == AppLang.ES) "Pega tu token del Developer Portal" else "Paste your Discord bot token"
                                    tokenValid -> if (lang == AppLang.ES) "Formato de token válido" else "Token format valid"
                                    else -> if (lang == AppLang.ES) "Formato inválido" else "Invalid token format"
                                },
                                fontSize = 12.sp,
                                color = if (token.isEmpty()) NeonColors.TextDim else if (tokenValid) NeonColors.NeonGreen else NeonColors.NeonRed
                            )
                            TextButton(onClick = {
                                token = "MTIzNDU2Nzg5MDEyMzQ1Njc4OTA1Ng.G1a2B3.abcdefghijklmnopqrstuvwxyz0123456"
                            }) {
                                Text(
                                    if (lang == AppLang.ES) "Usar demo" else "Fill demo",
                                    color = NeonColors.NeonCyan,
                                    fontSize = 12.sp
                                )
                            }
                        }
                        Button(
                            onClick = { step = DeployStep.CONFIG },
                            enabled = tokenValid,
                            colors = ButtonDefaults.buttonColors(containerColor = NeonColors.NeonGreen.copy(alpha = 0.2f)),
                            modifier = Modifier.fillMaxWidth().height(46.dp)
                        ) {
                            Text(
                                if (lang == AppLang.ES) "Validar y continuar" else "Validate & Continue",
                                color = NeonColors.NeonGreen,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    DeployStep.CONFIG -> {
                        OutlinedTextField(
                            value = botName,
                            onValueChange = { botName = it },
                            label = { Text(if (lang == AppLang.ES) "Nombre del bot" else "Bot Name") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = applicationId,
                            onValueChange = { applicationId = it },
                            label = { Text(if (lang == AppLang.ES) "ID de la aplicación" else "Application ID") },
                            placeholder = { Text("1234567890123456789") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Text(
                            if (lang == AppLang.ES) "ESPECIALIZACIÓN" else "SPECIALIZATION",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = NeonColors.TextSecondary
                        )
                        BotSpecialization.entries.forEach { spec ->
                            val selected = specialization == spec
                            Surface(
                                onClick = { specialization = spec },
                                shape = RoundedCornerShape(12.dp),
                                color = if (selected) NeonColors.NeonCyan.copy(alpha = 0.12f) else NeonColors.InputBg,
                                border = BorderStroke(1.dp, if (selected) NeonColors.NeonCyan else NeonColors.BorderAlt),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = when (spec) {
                                        BotSpecialization.MODERATION -> if (lang == AppLang.ES) "Moderación · AutoMod y logs" else "Moderation · AutoMod & logs"
                                        BotSpecialization.MUSIC -> if (lang == AppLang.ES) "Música y Voz · Cola de audio" else "Music & Voice · Audio queue"
                                        BotSpecialization.COMMUNITY -> if (lang == AppLang.ES) "Comunidad · Comandos y bienvenida" else "Community · Commands & welcome"
                                        BotSpecialization.ALL_IN_ONE -> if (lang == AppLang.ES) "Todo en uno · Suite completa" else "All-in-One · Full suite"
                                    },
                                    color = NeonColors.TextPrimary,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium,
                                    modifier = Modifier.padding(12.dp)
                                )
                            }
                        }
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { messageContentIntent = !messageContentIntent }
                        ) {
                            Checkbox(
                                checked = messageContentIntent,
                                onCheckedChange = { messageContentIntent = it }
                            )
                            Text(
                                if (lang == AppLang.ES) "Message Content Intent activado" else "Message Content Intent enabled",
                                color = NeonColors.TextSecondary,
                                fontSize = 12.sp
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                            OutlinedButton(onClick = { step = DeployStep.CONNECT }, modifier = Modifier.weight(1f)) {
                                Text(if (lang == AppLang.ES) "Atrás" else "Back")
                            }
                            Button(
                                onClick = { step = DeployStep.DEPLOY },
                                enabled = botName.isNotBlank(),
                                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(if (lang == AppLang.ES) "Continuar" else "Continue")
                            }
                        }
                    }

                    DeployStep.DEPLOY -> {
                        Text(
                            if (lang == AppLang.ES) "RESUMEN DE DESPLIEGUE" else "DEPLOYMENT SUMMARY",
                            color = NeonColors.NeonCyan,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text("${if (lang == AppLang.ES) "Nombre" else "Name"}: $botName", color = NeonColors.TextPrimary, fontSize = 13.sp)
                        Text("ID: ${applicationId.ifBlank { "Auto" }}", color = NeonColors.TextMuted, fontSize = 13.sp)
                        Text("${if (lang == AppLang.ES) "Especialización" else "Specialization"}: ${specialization.id}", color = NeonColors.TextMuted, fontSize = 13.sp)

                        if (oauthUrl.isNotEmpty()) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(onClick = {
                                    clipboard.setText(AnnotatedString(oauthUrl))
                                    copiedInvite = true
                                }) {
                                    Text(if (copiedInvite) "✓ Copiado" else "Copiar OAuth2", fontSize = 12.sp)
                                }
                                Button(onClick = {
                                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(oauthUrl))) }
                                }) {
                                    Text(if (lang == AppLang.ES) "Instalar" else "Install", fontSize = 12.sp)
                                }
                            }
                        }

                        if (deployComplete) {
                            Text(
                                if (lang == AppLang.ES) "✓ DESPLEGADO CORRECTAMENTE" else "✓ DEPLOYED SUCCESSFULLY",
                                color = NeonColors.NeonGreen,
                                fontWeight = FontWeight.Bold
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = onOpenDashboard,
                                    colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                                ) {
                                    Text(if (lang == AppLang.ES) "Ver en Dashboard" else "View Dashboard", fontSize = 12.sp)
                                }
                                OutlinedButton(onClick = {
                                    step = DeployStep.CONNECT
                                    botName = ""
                                    applicationId = ""
                                    token = ""
                                    deployComplete = false
                                }) {
                                    Text(if (lang == AppLang.ES) "Crear otro" else "Create Another", fontSize = 12.sp)
                                }
                            }
                        } else {
                            Button(
                                onClick = {
                                    if (!isDeploying) {
                                        isDeploying = true
                                        scope.launch {
                                            delay(500L)
                                            onDeploy(token, botName, applicationId, specialization, messageContentIntent)
                                            isDeploying = false
                                            deployComplete = true
                                        }
                                    }
                                },
                                enabled = !isDeploying,
                                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.NeonGreen),
                                modifier = Modifier.fillMaxWidth().height(48.dp)
                            ) {
                                Text(
                                    if (isDeploying) (if (lang == AppLang.ES) "Desplegando…" else "Deploying…")
                                    else (if (lang == AppLang.ES) "Desplegar en la nube" else "Deploy to Cloud"),
                                    color = NeonColors.Background,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }

        // Managed Bots
        Text(
            "${if (lang == AppLang.ES) "BOTS GESTIONADOS" else "MANAGED BOTS"} (${bots.size})",
            color = NeonColors.TextDim,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
        )
        bots.forEach { b ->
            val selected = b.id == activeBotId
            Surface(
                onClick = { onSelectBot(b.id) },
                shape = RoundedCornerShape(14.dp),
                color = NeonColors.Surface,
                border = BorderStroke(1.dp, if (selected) NeonColors.BrandViolet else NeonColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(b.botName, color = NeonColors.TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                        Text(
                            "${b.specialization.id} · ${b.serverCount} servers · ${b.memberCount} members",
                            color = NeonColors.TextMuted,
                            fontSize = 12.sp
                        )
                    }
                    IconButton(onClick = { onDeleteBot(b.id) }) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = NeonColors.NeonRed)
                    }
                }
            }
        }
        Spacer(Modifier.height(72.dp))
    }
}
