package com.discordbotmaker.android

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.mutableStateOf
import com.discordbotmaker.android.ui.navigation.AppNavigation
import com.discordbotmaker.android.ui.theme.AppTheme

class MainActivity : ComponentActivity() {
    private val deepLinkState = mutableStateOf<Uri?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleDeepLinkIntent(intent)
        setContent {
            AppTheme {
                AppNavigation(
                    deepLinkUri = deepLinkState.value,
                    onConsumeDeepLink = { deepLinkState.value = null }
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleDeepLinkIntent(intent)
    }

    private fun handleDeepLinkIntent(intent: Intent?) {
        val data = intent?.data ?: return
        if (data.scheme == "grid" && data.host == "discord-verified") {
            deepLinkState.value = data
        }
    }
}
