package com.discordbotmaker.android.ui.commands

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Layers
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

private data class CommandTemplateItem(
    val name: String,
    val category: String,
    val description: String,
    val responseType: ResponseType,
    val responseContent: String
)

private val COMMAND_TEMPLATES = listOf(
    CommandTemplateItem(
        name = "kick",
        category = "Moderation",
        description = "Remove a member from the server with a reason.",
        responseType = ResponseType.EMBED,
        responseContent = "{\"title\":\"Member Kicked\",\"description\":\"Removed {user} from the server. Reason: {reason}\",\"color\":\"#F59E0B\"}"
    ),
    CommandTemplateItem(
        name = "ban",
        category = "Moderation",
        description = "Permanently ban a member and log the moderation action.",
        responseType = ResponseType.EMBED,
        responseContent = "{\"title\":\"Member Banned\",\"description\":\"Banned {user} from the server. Reason: {reason}\",\"color\":\"#ED4245\"}"
    ),
    CommandTemplateItem(
        name = "poll",
        category = "Community",
        description = "Launch a yes/no community poll embed with reactions.",
        responseType = ResponseType.EMBED,
        responseContent = "{\"title\":\"Community Poll\",\"description\":\"Question: {question}\\nVote with ✅ or ❌ below.\",\"color\":\"#5865F2\"}"
    ),
    CommandTemplateItem(
        name = "warn",
        category = "Moderation",
        description = "Issue an official moderation warning to a user.",
        responseType = ResponseType.TEXT,
        responseContent = "⚠️ {user}, you have received an official warning. Reason: {reason}"
    ),
    CommandTemplateItem(
        name = "welcome",
        category = "Community",
        description = "Greet newly joined server members automatically.",
        responseType = ResponseType.TEXT,
        responseContent = "Welcome {user} to {server}! Read #rules to get started."
    )
)

@Composable
fun CommandBuilderScreen(
    lang: AppLang = AppLang.EN,
    commands: List<BotCommand>,
    onSaveCommand: (BotCommand, String?) -> Unit,
    onDeleteCommand: (BotCommand) -> Unit,
    onSyncCloud: () -> Unit
) {
    var editingCmd by remember { mutableStateOf<BotCommand?>(null) }
    var draftTemplate by remember { mutableStateOf<CommandTemplateItem?>(null) }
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
                    "COMMAND BUILDER",
                    color = NeonColors.NeonCyan,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            editingCmd = null
                            draftTemplate = null
                            showDialog = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = NeonColors.BrandViolet)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("New Command", fontSize = 12.sp)
                    }
                    OutlinedButton(onClick = onSyncCloud) {
                        Icon(Icons.Default.CloudUpload, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Cloud Sync", fontSize = 12.sp)
                    }
                }
            }
        }

        // Command Templates Section
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(Icons.Default.Layers, contentDescription = null, tint = NeonColors.BrandVioletLight, modifier = Modifier.size(16.dp))
            Text(
                "COMMAND TEMPLATES",
                color = NeonColors.TextSecondary,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
                letterSpacing = 0.8.sp
            )
        }

        COMMAND_TEMPLATES.forEach { tpl ->
            val existing = commands.firstOrNull { it.name == tpl.name }
            val exists = existing != null
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = NeonColors.Surface,
                border = BorderStroke(1.dp, NeonColors.BorderAlt),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("/${tpl.name}", color = NeonColors.TextPrimary, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text("${tpl.category} · ${tpl.responseType.name}", color = NeonColors.BrandVioletLight, fontSize = 11.sp)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedButton(
                                onClick = {
                                    editingCmd = existing
                                    draftTemplate = tpl
                                    showDialog = true
                                },
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 0.dp),
                                modifier = Modifier.height(32.dp)
                            ) {
                                Text(if (exists) "Customize" else "Use", fontSize = 11.sp)
                            }
                            Button(
                                onClick = {
                                    onSaveCommand(
                                        BotCommand(tpl.name, tpl.responseType, tpl.responseContent),
                                        existing?.name
                                    )
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (exists) NeonColors.OnlineGreen.copy(alpha = 0.2f) else NeonColors.BrandViolet
                                ),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 0.dp),
                                modifier = Modifier.height(32.dp)
                            ) {
                                Icon(
                                    if (exists) Icons.Default.Check else Icons.Default.Add,
                                    contentDescription = null,
                                    tint = if (exists) NeonColors.OnlineGreen else NeonColors.TextPrimary,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    if (exists) "Added" else "Add",
                                    fontSize = 11.sp,
                                    color = if (exists) NeonColors.OnlineGreen else NeonColors.TextPrimary
                                )
                            }
                        }
                    }
                    Text(tpl.description, color = NeonColors.TextMuted, fontSize = 12.sp)
                }
            }
        }

        Text(
            "COMMANDS",
            color = NeonColors.TextSecondary,
            fontWeight = FontWeight.Bold,
            fontSize = 12.sp,
            letterSpacing = 0.8.sp
        )

        if (commands.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = NeonColors.Surface,
                border = BorderStroke(1.dp, NeonColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "No commands configured yet. Select a template above or tap New Command.",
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
                            draftTemplate = null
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
        var name by remember { mutableStateOf(editingCmd?.name ?: draftTemplate?.name ?: "") }
        var type by remember { mutableStateOf(editingCmd?.responseType ?: draftTemplate?.responseType ?: ResponseType.TEXT) }
        var content by remember { mutableStateOf(editingCmd?.responseContent ?: draftTemplate?.responseContent ?: "") }

        AlertDialog(
            onDismissRequest = { showDialog = false },
            containerColor = NeonColors.Surface,
            title = { Text(if (editingCmd == null) "New Command" else "Edit /${editingCmd?.name}") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it.lowercase().replace(" ", "") },
                        label = { Text("Command name (without /)") },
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
                        label = { Text("Response Content") },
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
                    Text("Save")
                }
            },
            dismissButton = {
                TextButton(onClick = { showDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}
