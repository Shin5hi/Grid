package com.discordbotmaker.android.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val GridDarkColorScheme = darkColorScheme(
    primary = NeonColors.BrandViolet,
    onPrimary = NeonColors.TextPrimary,
    secondary = NeonColors.NeonCyan,
    onSecondary = NeonColors.Background,
    tertiary = NeonColors.NeonPink,
    background = NeonColors.Background,
    onBackground = NeonColors.TextPrimary,
    surface = NeonColors.Surface,
    onSurface = NeonColors.TextPrimary,
    surfaceVariant = NeonColors.SurfaceElevated,
    onSurfaceVariant = NeonColors.TextSecondary,
    outline = NeonColors.Border,
    error = NeonColors.NeonRed,
    onError = NeonColors.TextPrimary,
)

@Composable
fun AppTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = GridDarkColorScheme,
        content = content
    )
}
