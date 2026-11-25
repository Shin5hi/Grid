package com.discordbotmaker.android.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.PowerSettingsNew
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.AppRoute
import com.discordbotmaker.android.model.BotProfile
import com.discordbotmaker.android.state.generateOrionResponse
import com.discordbotmaker.android.ui.theme.NeonColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

private data class PopMessage(val fromOrion: Boolean, val text: String)

@Composable
fun OrionBubble(
    lang: AppLang,
    currentRoute: AppRoute,
    bots: List<BotProfile>,
    onOpenFullAssistant: () -> Unit,
    modifier: Modifier = Modifier
) {
    var offsetX by remember { mutableFloatStateOf(0f) }
    var offsetY by remember { mutableFloatStateOf(0f) }
    var isOpen by remember { mutableStateOf(false) }
    var isPoweredOff by remember { mutableStateOf(false) }
    var input by remember { mutableStateOf("") }
    var messages by remember {
        mutableStateOf(
            listOf(
                PopMessage(
                    fromOrion = true,
                    text = "¡Hola! Soy Orión. Pregúntame cualquier duda: sobre tu bot, sobre Grid o escribe /comandos."
                )
            )
        )
    }

    val scope = rememberCoroutineScope()
    val pulseTransition = rememberInfiniteTransition(label = "orionPulse")
    val pulseScale by pulseTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.24f,
        animationSpec = infiniteRepeatable(tween(1800), RepeatMode.Reverse),
        label = "pulseScale"
    )

    fun sendMsg(raw: String) {
        val text = raw.trim()
        if (text.isEmpty()) return
        val lower = text.lowercase()
        messages = messages + PopMessage(fromOrion = false, text = text)
        input = ""

        when {
            lower == "/comandos" -> {
                messages = messages + PopMessage(
                    true,
                    "Comandos disponibles:\n/o · Llamar a Orión\n/off · Apagar burbuja\n/on · Encender burbuja\n/pantalla · Analizar pantalla actual\n/comandos · Ver esta lista"
                )
            }
            lower == "/off" || lower.contains("apágate") || lower.contains("apagate") -> {
                messages = messages + PopMessage(true, "Vale, me desconecto y apago mi luz. Tócame cuando me necesites. 💤")
                scope.launch {
                    delay(700L)
                    isOpen = false
                    isPoweredOff = true
                }
            }
            lower == "/on" || lower == "/o" -> {
                isPoweredOff = false
                messages = messages + PopMessage(true, "¡Presente! Ya estoy aquí. 💡")
            }
            lower == "/pantalla" -> {
                val botNames = if (bots.isEmpty()) "ninguno todavía" else bots.joinToString { it.botName }
                messages = messages + PopMessage(
                    true,
                    "Estás en \"${currentRoute.name}\". Bots activos: $botNames."
                )
            }
            else -> {
                scope.launch {
                    delay(350L)
                    messages = messages + PopMessage(true, generateOrionResponse(text, lang))
                }
            }
        }
    }

    Box(
        modifier = modifier
            .offset { IntOffset(offsetX.roundToInt(), offsetY.roundToInt()) }
            .pointerInput(Unit) {
                detectDragGestures { change, dragAmount ->
                    change.consume()
                    offsetX += dragAmount.x
                    offsetY += dragAmount.y
                }
            }
    ) {
        if (!isPoweredOff) {
            Box(
                modifier = Modifier
                    .size(58.dp)
                    .scale(pulseScale)
                    .clip(CircleShape)
                    .background(NeonColors.OrionBlue.copy(alpha = 0.22f))
            )
        }

        Box(
            modifier = Modifier
                .size(56.dp)
                .clip(CircleShape)
                .background(NeonColors.Surface)
                .border(
                    width = 1.5.dp,
                    color = if (isPoweredOff) NeonColors.Border else NeonColors.OrionCyan.copy(alpha = 0.7f),
                    shape = CircleShape
                )
                .alpha(if (isPoweredOff) 0.45f else 1f)
                .clickable {
                    if (isPoweredOff) {
                        isPoweredOff = false
                        messages = messages + PopMessage(true, "¡Estoy de vuelta! ¿En qué te ayudo? 💡")
                    }
                    isOpen = !isOpen
                },
            contentAlignment = Alignment.Center
        ) {
            OrionRobotIcon(modifier = Modifier.size(36.dp), dim = isPoweredOff)
        }
    }

    if (isOpen) {
        val listState = rememberLazyListState()
        LaunchedEffect(messages.size) {
            if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
        }
        val chips = if (lang == AppLang.ES) {
            listOf("¿Cómo creo un bot?", "¿Qué hace AutoMod?", "/pantalla", "/comandos")
        } else {
            listOf("How to create a bot?", "What does AutoMod do?", "/pantalla", "/comandos")
        }

        Dialog(onDismissRequest = { isOpen = false }) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = NeonColors.Surface,
                border = androidx.compose.foundation.BorderStroke(1.5.dp, NeonColors.DiscordBlurple),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 380.dp, max = 520.dp)
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OrionRobotIcon(modifier = Modifier.size(28.dp))
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Orión", color = NeonColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text(
                                if (lang == AppLang.ES) "Modo básico" else "Basic mode",
                                color = NeonColors.TextMuted,
                                fontSize = 11.sp
                            )
                        }
                        TextButton(onClick = {
                            isOpen = false
                            onOpenFullAssistant()
                        }) {
                            Text(
                                if (lang == AppLang.ES) "Vista" else "Open",
                                color = NeonColors.OrionCyan,
                                fontSize = 11.sp
                            )
                        }
                        IconButton(onClick = {
                            isOpen = false
                            isPoweredOff = true
                        }) {
                            Icon(Icons.Default.PowerSettingsNew, contentDescription = "Off", tint = NeonColors.NeonRed)
                        }
                        IconButton(onClick = { isOpen = false }) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = NeonColors.TextMuted)
                        }
                    }
                    HorizontalDivider(color = NeonColors.Border)

                    LazyColumn(
                        state = listState,
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(messages) { msg ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = if (msg.fromOrion) Arrangement.Start else Arrangement.End
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (msg.fromOrion) NeonColors.SurfaceElevated else NeonColors.DiscordBlurple,
                                    modifier = Modifier.widthIn(max = 240.dp)
                                ) {
                                    Text(
                                        text = msg.text,
                                        color = NeonColors.TextPrimary,
                                        fontSize = 12.sp,
                                        lineHeight = 17.sp,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                                    )
                                }
                            }
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        chips.take(2).forEach { chip ->
                            OutlinedButton(
                                onClick = { sendMsg(chip) },
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier.height(28.dp),
                                border = androidx.compose.foundation.BorderStroke(1.dp, NeonColors.OrionCyan.copy(alpha = 0.5f))
                            ) {
                                Text(chip, fontSize = 10.sp, color = NeonColors.OrionCyan, maxLines = 1)
                            }
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = input,
                            onValueChange = { input = it },
                            placeholder = {
                                Text(
                                    if (lang == AppLang.ES) "Escribe o /comandos…" else "Type or /comandos…",
                                    fontSize = 12.sp,
                                    color = NeonColors.TextDim
                                )
                            },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(Modifier.width(8.dp))
                        IconButton(
                            onClick = { sendMsg(input) },
                            enabled = input.isNotBlank(),
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(NeonColors.DiscordBlurple)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send", tint = Color.White)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun OrionRobotIcon(modifier: Modifier = Modifier, dim: Boolean = false) {
    val bodyColor = if (dim) NeonColors.TextDim else NeonColors.OrionBlue
    val visorColor = if (dim) NeonColors.TextMuted else NeonColors.OrionCyan
    Canvas(modifier = modifier) {
        val sx = size.width / 48f
        val sy = size.height / 48f
        drawCircle(bodyColor, radius = 3.2f * sx, center = Offset(14f * sx, 7f * sy))
        drawCircle(bodyColor, radius = 3.2f * sx, center = Offset(34f * sx, 7f * sy))
        drawLine(bodyColor, Offset(15f * sx, 10f * sy), Offset(17f * sx, 16f * sy), strokeWidth = 2f * sx, cap = StrokeCap.Round)
        drawLine(bodyColor, Offset(33f * sx, 10f * sy), Offset(31f * sx, 16f * sy), strokeWidth = 2f * sx, cap = StrokeCap.Round)
        drawRoundRect(bodyColor, Offset(3f * sx, 22f * sy), Size(7f * sx, 12f * sy), CornerRadius(3.5f * sx))
        drawRoundRect(bodyColor, Offset(38f * sx, 22f * sy), Size(7f * sx, 12f * sy), CornerRadius(3.5f * sx))
        drawRoundRect(bodyColor, Offset(7f * sx, 14f * sy), Size(34f * sx, 29f * sy), CornerRadius(13f * sx))
        drawRoundRect(NeonColors.Surface, Offset(12f * sx, 19f * sy), Size(24f * sx, 19f * sy), CornerRadius(9f * sx))

        val prompt = Path().apply {
            moveTo(18f * sx, 25f * sy)
            lineTo(23f * sx, 28f * sy)
            lineTo(18f * sx, 31f * sy)
        }
        drawPath(prompt, color = visorColor, style = Stroke(width = 2.4f * sx, cap = StrokeCap.Round, join = StrokeJoin.Round))
        drawLine(visorColor, Offset(26f * sx, 32f * sy), Offset(32f * sx, 32f * sy), strokeWidth = 2.4f * sx, cap = StrokeCap.Round)
    }
}
