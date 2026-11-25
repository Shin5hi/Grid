package com.discordbotmaker.android.ui.splash

import android.content.Intent
import android.net.Uri
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AlternateEmail
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.ui.components.GridLogo
import com.discordbotmaker.android.ui.theme.NeonColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

private const val GRID_AUTH_BASE_URL =
    "https://ais-dev-dvv4dhgxvlhnchsq3d7orf-224853954617.europe-west2.run.app"

@Composable
fun OriginLoadingScreen(
    lang: AppLang = AppLang.EN,
    initialUsername: String = "",
    initialContact: String = "",
    initialVerified: Boolean = false,
    initialDiscordId: String = "",
    deepLinkUri: Uri? = null,
    onConsumeDeepLink: () -> Unit = {},
    onComplete: (discordUsername: String, discordContact: String, verified: Boolean, discordId: String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var coverStep by remember { mutableIntStateOf(if (deepLinkUri != null) 2 else 1) }
    var discordUsername by remember { mutableStateOf(initialUsername) }
    var discordContact by remember { mutableStateOf(initialContact) }
    var verifiedUsername by remember { mutableStateOf(if (initialVerified) initialUsername else "") }
    var verifiedDiscordId by remember { mutableStateOf(if (initialVerified) initialDiscordId else "") }
    var officialVerified by remember { mutableStateOf(initialVerified) }
    var isVerifying by remember { mutableStateOf(false) }
    var oauthError by remember { mutableStateOf("") }

    LaunchedEffect(deepLinkUri) {
        val uri = deepLinkUri ?: return@LaunchedEffect
        coverStep = 2
        val verifiedParam = uri.getQueryParameter("verified") == "true"
        val tokenParam = uri.getQueryParameter("token").orEmpty()
        val errorParam = uri.getQueryParameter("error").orEmpty()
        val handleParam = uri.getQueryParameter("username").orEmpty()
        onConsumeDeepLink()

        if (!verifiedParam || tokenParam.isBlank()) {
            officialVerified = false
            verifiedUsername = ""
            isVerifying = false
            oauthError = when (errorParam) {
                "DISCORD_NOT_VERIFIED" -> if (lang == AppLang.ES) {
                    "La cuenta $handleParam no está verificada en la app oficial de Discord."
                } else {
                    "Account $handleParam is not verified in the official Discord app."
                }
                "USERNAME_MISMATCH" -> if (lang == AppLang.ES) {
                    "La cuenta verificada ($handleParam) no coincide con el usuario ingresado."
                } else {
                    "Verified account ($handleParam) does not match entered username."
                }
                else -> if (lang == AppLang.ES) {
                    "No se pudo completar la verificación oficial en Discord."
                } else {
                    "Could not complete official Discord verification."
                }
            }
            return@LaunchedEffect
        }

        isVerifying = true
        val verifiedResult = withContext(Dispatchers.IO) {
            try {
                val conn = (URL("$GRID_AUTH_BASE_URL/api/auth/discord/verify-session").openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    setRequestProperty("Authorization", "Bearer $tokenParam")
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                if (conn.responseCode != 200) return@withContext null
                val body = conn.inputStream.bufferedReader().readText()
                val json = JSONObject(body)
                if (!json.optBoolean("valid", false)) return@withContext null
                val userObj = json.optJSONObject("user") ?: return@withContext null
                if (!userObj.optBoolean("verified", false)) return@withContext null
                Triple(
                    userObj.optString("username", ""),
                    userObj.optString("email", ""),
                    userObj.optString("id", "")
                )
            } catch (_: Exception) {
                null
            }
        }
        isVerifying = false
        if (verifiedResult != null && verifiedResult.first.isNotBlank()) {
            val normalized = if (verifiedResult.first.startsWith("@")) verifiedResult.first else "@${verifiedResult.first}"
            discordUsername = normalized
            if (verifiedResult.second.isNotBlank() && discordContact.isBlank()) {
                discordContact = verifiedResult.second
            }
            verifiedUsername = normalized
            verifiedDiscordId = verifiedResult.third
            officialVerified = true
            oauthError = ""
        } else {
            officialVerified = false
            oauthError = if (lang == AppLang.ES) {
                "No se pudo confirmar la verificación oficial con Discord."
            } else {
                "Could not confirm official Discord verification."
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(NeonColors.OriginBg)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Compact Top Header (Cover switcher only — avoids duplicating centered Grid logo and stays full English)
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.End
        ) {
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(NeonColors.Surface)
                    .border(1.dp, NeonColors.BorderAlt, RoundedCornerShape(8.dp))
                    .padding(2.dp)
            ) {
                CoverTab(
                    label = "Cover 1",
                    selected = coverStep == 1,
                    onClick = { coverStep = 1 }
                )
                CoverTab(
                    label = "Cover 2",
                    selected = coverStep == 2,
                    onClick = { coverStep = 2 }
                )
            }
        }

        // Non-scrolling Cover Content
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            if (coverStep == 1) {
                CoverIntroContent(
                    lang = lang,
                    onSignIn = { coverStep = 2 }
                )
            } else {
                CoverDiscordAuthContent(
                    lang = lang,
                    discordUsername = discordUsername,
                    discordContact = discordContact,
                    verifiedUsername = verifiedUsername,
                    officialVerified = officialVerified,
                    isVerifying = isVerifying,
                    oauthError = oauthError,
                    onUsernameChange = { next ->
                        discordUsername = next
                        val cleanNext = next.trim().trimStart('@').lowercase()
                        val cleanVerified = verifiedUsername.trim().trimStart('@').lowercase()
                        if (officialVerified && cleanNext != cleanVerified) {
                            officialVerified = false
                        }
                    },
                    onContactChange = { next ->
                        discordContact = next
                        if (officialVerified) {
                            officialVerified = false
                        }
                    },
                    onVerifyOfficial = {
                        oauthError = ""
                        isVerifying = true
                        scope.launch {
                            val result = withContext(Dispatchers.IO) {
                                try {
                                    val encodedUser = URLEncoder.encode(discordUsername.trim(), "UTF-8")
                                    val encodedContact = URLEncoder.encode(discordContact.trim(), "UTF-8")
                                    val endpoint = "$GRID_AUTH_BASE_URL/api/auth/discord/url?platform=android&expectedUsername=$encodedUser&expectedContact=$encodedContact"
                                    val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                                        requestMethod = "GET"
                                        connectTimeout = 8000
                                        readTimeout = 8000
                                    }
                                    val code = conn.responseCode
                                    val stream = if (code in 200..299) conn.inputStream else conn.errorStream
                                    val body = stream?.bufferedReader()?.readText().orEmpty()
                                    val json = JSONObject(body.ifBlank { "{}" })
                                    if (code == 200) {
                                        Pair(json.optString("url", ""), "")
                                    } else {
                                        Pair("", json.optString("message", ""))
                                    }
                                } catch (_: Exception) {
                                    Pair("", "")
                                }
                            }
                            isVerifying = false
                            val authUrl = result.first
                            if (authUrl.isNotBlank()) {
                                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(authUrl))
                                context.startActivity(intent)
                            } else {
                                oauthError = result.second.ifBlank {
                                    if (lang == AppLang.ES) {
                                        "Configura DISCORD_CLIENT_ID y DISCORD_CLIENT_SECRET para verificar cuentas en Discord oficial."
                                    } else {
                                        "Configure DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET to verify official Discord accounts."
                                    }
                                }
                            }
                        }
                    },
                    onBack = { coverStep = 1 },
                    onSubmit = {
                        val cleanTyped = discordUsername.trim().trimStart('@').lowercase()
                        val cleanVerified = verifiedUsername.trim().trimStart('@').lowercase()
                        if (officialVerified && cleanTyped.length >= 2 && cleanTyped == cleanVerified) {
                            val normalized = if (discordUsername.trim().startsWith("@")) {
                                discordUsername.trim()
                            } else {
                                "@${discordUsername.trim()}"
                            }
                            onComplete(normalized, discordContact.trim(), true, verifiedDiscordId)
                        }
                    }
                )
            }
        }

        Text(
            text = "Create, Organize, Move Forward. · v2.0",
            color = NeonColors.TextDim,
            fontSize = 11.sp,
            textAlign = TextAlign.Center
        )
    }
}

@Composable
private fun CoverTab(label: String, selected: Boolean, onClick: () -> Unit) {
    Surface(
        onClick = onClick,
        color = if (selected) NeonColors.OriginBlue else Color.Transparent,
        shape = RoundedCornerShape(6.dp)
    ) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium,
            color = if (selected) Color.White else NeonColors.TextMuted,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
        )
    }
}

@Composable
private fun CoverIntroContent(
    lang: AppLang,
    onSignIn: () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "sweepRing")
    val angle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(2400, easing = LinearEasing), RepeatMode.Restart),
        label = "ringAngle"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceEvenly
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                modifier = Modifier.size(110.dp),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    drawCircle(
                        color = NeonColors.OriginBlue.copy(alpha = 0.16f),
                        style = Stroke(width = 3.dp.toPx())
                    )
                    drawArc(
                        color = NeonColors.OriginBlue,
                        startAngle = angle,
                        sweepAngle = 110f,
                        useCenter = false,
                        style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round)
                    )
                }
                GridLogo(size = 66.dp)
            }

            Spacer(Modifier.height(10.dp))
            Text(
                text = "Grid",
                color = NeonColors.TextPrimary,
                fontSize = 38.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = (-0.5).sp
            )
            Text(
                text = "AI EXECUTIVE ASSISTANT",
                color = NeonColors.TextMuted,
                fontSize = 10.sp,
                letterSpacing = 2.sp
            )
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = buildAnnotatedString {
                    if (lang == AppLang.ES) {
                        append("Tu día.\nOrganizado.\n")
                        withStyle(SpanStyle(color = NeonColors.OriginBlue)) {
                            append("Inteligentemente.")
                        }
                    } else {
                        append("Your day.\nOrganized.\n")
                        withStyle(SpanStyle(color = NeonColors.OriginBlue)) {
                            append("Intelligently.")
                        }
                    }
                },
                color = NeonColors.TextPrimary,
                fontSize = 31.sp,
                lineHeight = 36.sp,
                fontWeight = FontWeight.Medium,
                textAlign = TextAlign.Center
            )

            Spacer(Modifier.height(14.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(6.dp).clip(CircleShape).background(NeonColors.BorderAlt))
                Box(Modifier.width(20.dp).height(6.dp).clip(CircleShape).background(NeonColors.OriginBlue))
                Box(Modifier.size(6.dp).clip(CircleShape).background(NeonColors.BorderAlt))
            }
        }

        // Only Sign In — enforces verified Discord registration
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 340.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Button(
                onClick = onSignIn,
                shape = CircleShape,
                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.OriginBlue),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Text(
                    if (lang == AppLang.ES) "Iniciar sesión" else "Sign In",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )
            }
            Text(
                text = if (lang == AppLang.ES) {
                    "Requiere cuenta verificada en la app oficial de Discord"
                } else {
                    "Requires an account verified in the official Discord app"
                },
                color = NeonColors.TextDim,
                fontSize = 11.sp,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
private fun CoverDiscordAuthContent(
    lang: AppLang,
    discordUsername: String,
    discordContact: String,
    verifiedUsername: String,
    officialVerified: Boolean,
    isVerifying: Boolean,
    oauthError: String,
    onUsernameChange: (String) -> Unit,
    onContactChange: (String) -> Unit,
    onVerifyOfficial: () -> Unit,
    onBack: () -> Unit,
    onSubmit: () -> Unit
) {
    val cleanTyped = discordUsername.trim().trimStart('@').lowercase()
    val cleanVerified = verifiedUsername.trim().trimStart('@').lowercase()
    val cleanContact = discordContact.trim()
    val isContactValid = android.util.Patterns.EMAIL_ADDRESS.matcher(cleanContact).matches() ||
        Regex("^\\d{17,20}$").matches(cleanContact)
    val isFormReadyForVerify = cleanTyped.length >= 2 && !cleanTyped.contains(' ') && isContactValid
    val canContinue = officialVerified && isFormReadyForVerify && cleanTyped == cleanVerified

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(vertical = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceEvenly
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            GridLogo(size = 48.dp, withSparkle = true)
            Spacer(Modifier.height(2.dp))
            Text(
                text = "Grid",
                color = NeonColors.TextPrimary,
                fontSize = 26.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = (-0.5).sp
            )
            Text(
                text = "Discord Bot Maker",
                color = NeonColors.TextMuted,
                fontSize = 12.sp
            )
        }

        // Official verification requirement banner
        Surface(
            shape = RoundedCornerShape(12.dp),
            color = NeonColors.Surface.copy(alpha = 0.75f),
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.VerifiedUser, contentDescription = null, tint = NeonColors.NeonCyan, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    if (lang == AppLang.ES) "Acceso exclusivo para cuentas verificadas en Discord oficial."
                    else "Access requires a verified account in the official Discord app.",
                    color = NeonColors.TextSecondary,
                    fontSize = 12.sp
                )
            }
        }

        // Discord Account Registration + Verification Card
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.BorderAlt),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        if (lang == AppLang.ES) "CUENTA DE DISCORD VERIFICADA" else "VERIFIED DISCORD ACCOUNT",
                        color = NeonColors.NeonCyan,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.8.sp
                    )
                    if (officialVerified) {
                        Text(
                            if (lang == AppLang.ES) "Verificada ✓" else "Verified ✓",
                            color = NeonColors.OnlineGreen,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
                OutlinedTextField(
                    value = discordUsername,
                    onValueChange = onUsernameChange,
                    leadingIcon = { Icon(Icons.Default.Person, contentDescription = null, tint = NeonColors.OriginBlue, modifier = Modifier.size(18.dp)) },
                    label = { Text("Discord account (@username) *", fontSize = 12.sp) },
                    placeholder = { Text("@discord_user", fontSize = 12.sp) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = discordContact,
                    onValueChange = onContactChange,
                    leadingIcon = { Icon(Icons.Default.AlternateEmail, contentDescription = null, tint = NeonColors.OriginBlue, modifier = Modifier.size(18.dp)) },
                    label = { Text("Email or Discord ID *", fontSize = 12.sp) },
                    placeholder = { Text("name@email.com or 123456789012345678", fontSize = 12.sp) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedButton(
                    onClick = onVerifyOfficial,
                    enabled = !isVerifying && isFormReadyForVerify,
                    border = BorderStroke(
                        1.dp,
                        if (officialVerified) NeonColors.OnlineGreen.copy(alpha = 0.5f) else NeonColors.OriginBlue.copy(alpha = 0.7f)
                    ),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth().height(40.dp)
                ) {
                    Icon(
                        if (officialVerified) Icons.Default.CheckCircle else Icons.Default.VerifiedUser,
                        contentDescription = null,
                        tint = if (officialVerified) NeonColors.OnlineGreen else NeonColors.OriginBlue,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = when {
                            officialVerified -> if (lang == AppLang.ES) "Verificada en Discord oficial ($verifiedUsername)" else "Verified in official Discord ($verifiedUsername)"
                            isVerifying -> if (lang == AppLang.ES) "Abriendo Discord oficial…" else "Opening official Discord…"
                            else -> if (lang == AppLang.ES) "Verificar en la app oficial de Discord" else "Verify in official Discord app"
                        },
                        fontSize = 12.sp,
                        color = if (officialVerified) NeonColors.OnlineGreen else NeonColors.TextPrimary
                    )
                }
                if (oauthError.isNotBlank()) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.ErrorOutline, contentDescription = null, tint = NeonColors.NeonRed, modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(oauthError, color = NeonColors.NeonRed, fontSize = 11.sp, lineHeight = 14.sp)
                    }
                }
            }
        }

        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Button(
                onClick = onSubmit,
                enabled = canContinue,
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.OriginBlue),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(46.dp)
            ) {
                Text(
                    if (lang == AppLang.ES) "Continuar con Discord" else "Continue with Discord",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                TextButton(
                    onClick = onBack,
                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                    modifier = Modifier.height(26.dp)
                ) {
                    Text(
                        if (lang == AppLang.ES) "← Volver" else "← Back",
                        color = NeonColors.TextMuted,
                        fontSize = 11.sp
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Lock, contentDescription = null, tint = NeonColors.TextDim, modifier = Modifier.size(12.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(
                        text = if (lang == AppLang.ES) "Verificación oficial obligatoria" else "Official verification required",
                        color = NeonColors.TextDim,
                        fontSize = 11.sp
                    )
                }
            }
        }
    }
}
