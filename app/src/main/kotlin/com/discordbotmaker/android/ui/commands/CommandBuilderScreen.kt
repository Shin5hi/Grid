package com.discordbotmaker.android.ui.commands

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.discordbotmaker.android.model.AppLang
import com.discordbotmaker.android.model.BotCommand
import com.discordbotmaker.android.model.ResponseType
import com.discordbotmaker.android.ui.theme.NeonColors

@Composable
fun CommandBuilderScreen(
    lang: AppLang,
    commands: List<BotCommand>,
    onSaveCommand: (BotCommand, String?) -> Unit,
    onDeleteCommand: (BotCommand) -> Unit,
    onSyncCloud: () -> Unit
) {
    var editingCmd by remember { mutableStateOf<BotCommand?>(null) }
    var showDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = NeonColors.Surface,
            border = BorderStroke(1.dp, NeonColors.Border),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    if (lang == AppLang.ES) "CONSTRUCTOR DE COMANDOS" else "COMMAND BUILDER",
                    color = NeonColors.NeonCyan,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            editingCmd = null
                            showDialog = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(if (lang == AppLang.ES) "Nuevo comando" else "New Command", fontSize = 12.sp)
                    }
                    OutlinedButton(onClick = onSyncCloud) {
                        Icon(Icons.Default.CloudUpload, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(if (lang == AppLang.ES) "Sincronizar" else "Cloud Sync", fontSize = 12.sp)
                    }
                }
            }
        }

        if (commands.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = NeonColors.Surface,
                border = BorderStroke(1.dp, NeonColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = if (lang == AppLang.ES) "No hay comandos configurados todavía." else "No commands configured yet.",
                    color = NeonColors.TextDim,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(24.dp)
                )
            }
        } else {
            commands.forEach { cmd ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = NeonColors.Surface,
                    border = BorderStroke(1.dp, NeonColors.Border),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("/${cmd.name}", color = NeonColors.NeonCyan, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                            Text(cmd.responseType.name, color = NeonColors.BrandVioletLight, fontSize = 11.sp)
                            if (cmd.responseContent.isNotBlank()) {
                                Text(cmd.responseContent, color = NeonColors.TextMuted, fontSize = 12.sp, maxLines = 2)
                            }
                        }
                        IconButton(onClick = {
                            editingCmd = cmd
                            showDialog = true
                        }) {
                            Icon(Icons.Default.Edit, contentDescription = "Edit", tint = NeonColors.TextSecondary)
                        }
                        IconButton(onClick = { onDeleteCommand(cmd) }) {
                            Icon(Icons.Default.Delete, contentDescription = "Delete", tint = NeonColors.NeonRed)
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(72.dp))
    }

    if (showDialog) {
        var name by remember { mutableStateOf(editingCmd?.name ?: "") }
        var type by remember { mutableStateOf(editingCmd?.responseType ?: ResponseType.TEXT) }
        var content by remember { mutableStateOf(editingCmd?.responseContent ?: "") }

        AlertDialog(
            onDismissRequest = { showDialog = false },
            containerColor = NeonColors.Surface,
            title = { Text(if (editingCmd == null) "Nuevo comando" else "Editar /${editingCmd?.name}") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it.lowercase().replace(" ", "") },
                        label = { Text("Nombre (sin /)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        ResponseType.entries.forEach { t ->
                            FilterChip(
                                selected = type == t,
                                onClick = { type = t },
                                label = { Text(t.name, fontSize = 10.sp) }
                            )
                        }
                    }
                    OutlinedTextField(
                        value = content,
                        onValueChange = { content = it },
                        label = { Text(if (lang == AppLang.ES) "Respuesta" else "Response Content") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (name.isNotBlank()) {
                            onSaveCommand(BotCommand(name.trim(), type, content.trim()), editingCmd?.name)
                            showDialog = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                ) {
                    Text(if (lang == AppLang.ES) "Guardar" else "Save")
                }
            },
            dismissButton = {
                TextButton(onClick = { showDialog = false }) {
                    Text(if (lang == AppLang.ES) "Cancelar" else "Cancel")
                }
            }
        )
    }
}
