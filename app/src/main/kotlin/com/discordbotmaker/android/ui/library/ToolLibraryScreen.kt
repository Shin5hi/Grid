package com.discordbotmaker.android.ui.library

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.ChannelPermission
import com.discordbotmaker.android.model.TreeCategory
import com.discordbotmaker.android.ui.components.GridLogo
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun ToolLibraryScreen(
    lang: AppLang,
    categories: List<TreeCategory>,
    onChannelSelected: (String) -> Unit,
    onAddChannel: (categoryId: String, name: String, emoji: String, uppercase: Boolean, perm: ChannelPermission) -> Unit
) {
    var query by remember { mutableStateOf("") }
    var expanded by remember {
        mutableStateOf(categories.associate { it.id to it.initiallyExpanded })
    }
    var showNewModal by remember { mutableStateOf(false) }

    val filtered = remember(categories, query) {
        val q = query.trim().lowercase()
        if (q.isEmpty()) categories
        else categories.mapNotNull { cat ->
            val matched = cat.channels.filter {
                it.name.lowercase().contains(q) || it.label.lowercase().contains(q)
            }
            when {
                cat.name.lowercase().contains(q) -> cat.copy(channels = matched.ifEmpty { cat.channels })
                matched.isNotEmpty() -> cat.copy(channels = matched)
                else -> null
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Header
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GridLogo(size = 28.dp)
                    Spacer(Modifier.width(10.dp))
                    Column {
                        Text("The Tree", color = NeonColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                        Text("Server Tree View", color = NeonColors.TextDim, fontSize = 11.sp)
                    }
                }
                Button(
                    onClick = { showNewModal = true },
                    colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(if (lang == AppLang.ES) "Nuevo canal" else "New Channel", fontSize = 12.sp)
                }
            }
        }

        // Search
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = NeonColors.TextDim) },
            placeholder = {
                Text(
                    if (lang == AppLang.ES) "Buscar herramientas o canales" else "Search tools",
                    fontSize = 13.sp
                )
            },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        // Orion Featured Banner
        Surface(
            onClick = { onChannelSelected("orion-assistant") },
            shape = RoundedCornerShape(14.dp),
            color = NeonColors.SurfaceElevated,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.Radio, contentDescription = null, tint = NeonColors.BrandVioletLight, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(10.dp))
                Text("Orion Assistant", color = NeonColors.TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, modifier = Modifier.weight(1f))
                Surface(color = NeonColors.BrandViolet, shape = RoundedCornerShape(4.dp)) {
                    Text("NEW", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                }
                Spacer(Modifier.width(6.dp))
                Icon(Icons.Default.ChevronRight, contentDescription = null, tint = NeonColors.TextDim)
            }
        }

        // Tree Categories
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                filtered.forEachIndexed { cIdx, category ->
                    val isOpen = if (query.isNotBlank()) true else (expanded[category.id] == true)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                expanded = expanded + (category.id to !isOpen)
                            }
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(7.dp)
                                .clip(CircleShape)
                                .background(Color(category.accentHex))
                        )
                        Spacer(Modifier.width(8.dp))
                        Surface(color = NeonColors.SurfaceElevated, shape = RoundedCornerShape(6.dp)) {
                            Text(
                                category.count.toString(),
                                color = NeonColors.TextMuted,
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                        Spacer(Modifier.width(8.dp))
                        Text(
                            category.name,
                            color = NeonColors.TextMuted,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.weight(1f)
                        )
                        Icon(
                            Icons.Default.ChevronRight,
                            contentDescription = null,
                            tint = NeonColors.TextDim,
                            modifier = Modifier.rotate(if (isOpen) 90f else 0f)
                        )
                    }

                    if (isOpen) {
                        category.channels.forEachIndexed { idx, ch ->
                            val isLast = idx == category.channels.lastIndex
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(36.dp)
                                    .clickable { onChannelSelected(ch.id) }
                                    .padding(end = 14.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Canvas(modifier = Modifier.width(34.dp).fillMaxHeight()) {
                                    val x = 14.dp.toPx()
                                    val midY = size.height / 2f
                                    drawLine(NeonColors.Border, Offset(x, 0f), Offset(x, if (isLast) midY else size.height), strokeWidth = 1.5.dp.toPx())
                                    drawLine(NeonColors.Border, Offset(x, midY), Offset(size.width - 4.dp.toPx(), midY), strokeWidth = 1.5.dp.toPx())
                                }
                                Text(ch.icon, color = NeonColors.TextDim, fontSize = 12.sp, modifier = Modifier.width(20.dp))
                                Text(ch.label.ifEmpty { ch.name }, color = NeonColors.TextSecondary, fontSize = 13.sp, modifier = Modifier.weight(1f))
                                if (ch.count > 0) {
                                    Text(ch.count.toString(), color = NeonColors.TextDim, fontSize = 11.sp)
                                }
                                if (ch.isPro) {
                                    Spacer(Modifier.width(6.dp))
                                    Surface(color = NeonColors.NeonPink.copy(alpha = 0.16f), shape = RoundedCornerShape(4.dp)) {
                                        Text("PRO", color = NeonColors.NeonPink, fontSize = 9.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp))
                                    }
                                }
                            }
                        }
                    }

                    if (cIdx < filtered.lastIndex) {
                        HorizontalDivider(color = NeonColors.Border)
                    }
                }
            }
        }
        Spacer(Modifier.height(72.dp))
    }

    if (showNewModal) {
        var targetCat by remember { mutableStateOf(categories.getOrNull(1)?.id ?: "inbox") }
        var name by remember { mutableStateOf("") }
        var emoji by remember { mutableStateOf("") }
        var uppercase by remember { mutableStateOf(false) }
        var permission by remember { mutableStateOf(ChannelPermission.PUBLIC) }

        AlertDialog(
            onDismissRequest = { showNewModal = false },
            containerColor = NeonColors.Surface,
            title = { Text(if (lang == AppLang.ES) "Nuevo canal" else "New Channel", color = NeonColors.TextPrimary) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text(if (lang == AppLang.ES) "Nombre" else "Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = emoji,
                        onValueChange = { emoji = it.take(4) },
                        label = { Text("Emoji (opcional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = uppercase, onCheckedChange = { uppercase = it })
                        Text(if (lang == AppLang.ES) "MAYÚSCULAS" else "UPPERCASE", color = NeonColors.TextSecondary, fontSize = 12.sp)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        ChannelPermission.entries.forEach { perm ->
                            FilterChip(
                                selected = permission == perm,
                                onClick = { permission = perm },
                                label = { Text(perm.id, fontSize = 10.sp) }
                            )
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (name.isNotBlank()) {
                            onAddChannel(targetCat, name, emoji, uppercase, permission)
                            expanded = expanded + (targetCat to true)
                            showNewModal = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                ) {
                    Text(if (lang == AppLang.ES) "Crear" else "Create")
                }
            },
            dismissButton = {
                TextButton(onClick = { showNewModal = false }) {
                    Text(if (lang == AppLang.ES) "Cancelar" else "Cancel")
                }
            }
        )
    }
}
