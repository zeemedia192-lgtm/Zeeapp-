package com.zeeprinting.welcomecaller.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val ZeeColorScheme = lightColorScheme(
    primary = Color(0xFF0F4C81),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE0ECFF),
    onPrimaryContainer = Color(0xFF0A2E4D),
    surface = Color(0xFFFFFFFF),
    background = Color(0xFFF8FAFC),
    onSurface = Color(0xFF0F172A),
    onBackground = Color(0xFF0F172A),
    outline = Color(0xFFCBD5E1),
    error = Color(0xFFB91C1C),
)

@Composable
fun ZeeWelcomeCallerTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ZeeColorScheme,
        content = content
    )
}
