package com.discordbotmaker.android.ui.settings

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun SettingsScreen(
    onOpenCovers: () -> Unit,
    onResetDemoData: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            "Settings",
            color = NeonColors.TextPrimary,
            fontWeight = FontWeight.Bold,
            fontSize = 18.sp
        )

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Grid Covers", color = NeonColors.TextPrimary)
                    OutlinedButton(onClick = onOpenCovers) {
                        Text("View Covers", fontSize = 12.sp)
                    }
                }
                HorizontalDivider(color = NeonColors.Border)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Reset Local Data", color = NeonColors.TextPrimary)
                    OutlinedButton(
                        onClick = onResetDemoData,
                        border = BorderStroke(1.dp, NeonColors.NeonRed.copy(alpha = 0.5f))
                    ) {
                        Text("Reset", color = NeonColors.NeonRed, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
