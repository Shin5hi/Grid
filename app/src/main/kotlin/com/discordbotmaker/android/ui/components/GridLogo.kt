package com.discordbotmaker.android.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.discordbotmaker.android.ui.theme.NeonColors

private val GRID_TILES = listOf(
    "M12,0H28.3V28.3H0V12A12,12 0 0 1 12,0Z",
    "M33.9,0H62.3A7,7 0 0 1 69.3,7V28.3H33.9Z",
    "M0,34.6H28.3V65.4H0Z",
    "M55.2,35.4H89.4C93.5,35.4 96.9,38.8 96.9,42.9V66.1H72.5L49.8,42.2C49.3,38.6 51.5,35.4 55.2,35.4Z",
    "M0,71.7H28.3V100H12A12,12 0 0 1 0,88Z",
    "M33.9,71.7H63.8V100H33.9Z",
    "M70.1,71.7H96.9V89A11,11 0 0 1 85.9,100H70.1Z"
)

private const val SPARKLE_PATH =
    "M91.7,-9.6C93.9,0.2 93.9,0.2 103.7,2.4C93.9,4.6 93.9,4.6 91.7,14.4C89.5,4.6 89.5,4.6 79.7,2.4C89.5,0.2 89.5,0.2 91.7,-9.6Z"

@Composable
fun GridLogo(
    size: Dp = 36.dp,
    withSparkle: Boolean = false,
    tint: Color = NeonColors.LogoBlue,
    modifier: Modifier = Modifier
) {
    val tilePaths = remember {
        GRID_TILES.map { d -> PathParser().parsePathString(d).toPath() }
    }
    val sparklePath = remember { PathParser().parsePathString(SPARKLE_PATH).toPath() }

    Canvas(modifier = modifier.size(size)) {
        val vbWidth = if (withSparkle) 104f else 97f
        val vbHeight = if (withSparkle) 109.6f else 100f
        val scale = minOf(this.size.width / vbWidth, this.size.height / vbHeight)
        val matrix = Matrix().apply {
            scale(scale, scale)
            if (withSparkle) translate(0f, 9.6f)
        }
        tilePaths.forEach { src ->
            val p = Path().apply {
                addPath(src)
                transform(matrix)
            }
            drawPath(p, color = tint)
        }
        if (withSparkle) {
            val sp = Path().apply {
                addPath(sparklePath)
                transform(matrix)
            }
            drawPath(sp, color = tint)
        }
    }
}
