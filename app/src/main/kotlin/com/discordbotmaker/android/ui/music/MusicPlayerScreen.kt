package com.discordbotmaker.android.ui.music

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.MusicPlayerState
import com.discordbotmaker.android.model.PlaybackState
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun MusicPlayerScreen(
    lang: AppLang,
    state: MusicPlayerState,
    onPlay: () -> Unit,
    onPause: () -> Unit,
    onSkip: () -> Unit,
    onStop: () -> Unit,
    onAddTrack: (String) -> Unit
) {
    var trackInput by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            if (lang == AppLang.ES) "REPRODUCTOR DE MÚSICA" else "MUSIC PLAYER",
            color = NeonColors.NeonGreen,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp
        )

        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = trackInput,
                onValueChange = { trackInput = it },
                placeholder = { Text(if (lang == AppLang.ES) "Canción o URL…" else "Track or URL…", fontSize = 13.sp) },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    if (trackInput.isNotBlank()) {
                        onAddTrack(trackInput)
                        trackInput = ""
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
            ) {
                Icon(Icons.Default.Add, contentDescription = null)
            }
        }

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                val track = state.currentTrack
                if (track == null) {
                    Text(
                        if (lang == AppLang.ES) "Sin pistas activas. Añade una arriba." else "No track playing. Add one above.",
                        color = NeonColors.TextDim,
                        fontSize = 13.sp
                    )
                } else {
                    Text("${track.thumbnailEmoji}  ${track.title}", color = NeonColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text(track.artist, color = NeonColors.TextMuted, fontSize = 12.sp)
                    LinearProgressIndicator(
                        progress = { (state.progressSeconds.toFloat() / track.durationSeconds.toFloat()).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth(),
                        color = NeonColors.BrandViolet
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    IconButton(onClick = { if (state.playbackState == PlaybackState.PLAYING) onPause() else onPlay() }) {
                        Icon(
                            if (state.playbackState == PlaybackState.PLAYING) Icons.Default.Pause else Icons.Default.PlayArrow,
                            contentDescription = "Play/Pause",
                            tint = NeonColors.NeonGreen
                        )
                    }
                    IconButton(onClick = onSkip) {
                        Icon(Icons.Default.SkipNext, contentDescription = "Skip", tint = NeonColors.TextPrimary)
                    }
                    IconButton(onClick = onStop) {
                        Icon(Icons.Default.Stop, contentDescription = "Stop", tint = NeonColors.NeonRed)
                    }
                }
            }
        }

        Text(
            "${if (lang == AppLang.ES) "SIGUIENTE EN COLA" else "UP NEXT"} (${state.queue.size})",
            color = NeonColors.TextDim,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
        )
        state.queue.forEachIndexed { idx, q ->
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = NeonColors.Surface,
                border = BorderStroke(1.dp, NeonColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "${idx + 1}. ${q.thumbnailEmoji} ${q.title}",
                    color = NeonColors.TextSecondary,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }
        Spacer(Modifier.height(72.dp))
    }
}
