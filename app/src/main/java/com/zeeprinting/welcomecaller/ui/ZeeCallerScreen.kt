package com.zeeprinting.welcomecaller.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.zeeprinting.welcomecaller.R
import com.zeeprinting.welcomecaller.data.CallerSettings
import com.zeeprinting.welcomecaller.service.CallPhase
import com.zeeprinting.welcomecaller.service.LiveCallState
import kotlin.math.roundToInt

@Composable
fun ZeeCallerScreen(
    settings: CallerSettings,
    callState: LiveCallState,
    permissionMap: Map<String, Boolean>,
    isDefaultDialer: Boolean,
    isBatteryIgnored: Boolean,
    isRecording: Boolean,
    isPreviewPlaying: Boolean,
    feedbackMessage: String,
    onRequestPermissions: () -> Unit,
    onRequestDefaultDialer: () -> Unit,
    onOpenBatterySettings: () -> Unit,
    onOpenAppInfo: () -> Unit,
    onRefreshStatus: () -> Unit,
    onToggleAutoAnswer: (Boolean) -> Unit,
    onChangeAutoAnswerDelay: (Int) -> Unit,
    onToggleWelcomeAudio: (Boolean) -> Unit,
    onToggleLocalSpeakerTest: (Boolean) -> Unit,
    onToggleRecord: () -> Unit,
    onPickAudioFile: () -> Unit,
    onTogglePreview: () -> Unit,
    onClearAudio: () -> Unit,
    onAnswerNow: () -> Unit,
    onDisconnectCall: () -> Unit,
) {
    val allPermissionsGranted = permissionMap.isNotEmpty() && permissionMap.values.all { it }

    Scaffold(
        containerColor = Color(0xFFF8FAFC)
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "Zee Welcome Caller",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A)
                )
                Text(
                    text = "Vivo Y39 5G · Android 15 · Jio SIM नियंत्रण पैनल",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF475569)
                )
            }

            // Honest OS Limitation Notice
            SectionCard(borderColor = Color(0xFFFECACA), bgColor = Color(0xFFFEF2F2)) {
                Text(
                    text = "महत्वपूर्ण तकनीकी सीमा (Android 15)",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF991B1B)
                )
                Text(
                    text = "आधिकारिक Android APIs से सामान्य ऐप Jio SIM कॉल के Uplink में ग्राहक के कान तक सीधे MP3/WAV ऑडियो नहीं भेज सकते। इस ऐप में केवल वे सुविधाएँ हैं जो वास्तव में काम करती हैं: Auto Answer, कॉल स्टेटस, ऑडियो रिकॉर्डिंग और स्थानीय स्पीकर टेस्ट।",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF7F1D1D)
                )
            }

            // Live Incoming Call Status
            SectionCard {
                Text(
                    text = "इनकमिंग कॉल की स्थिति",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = callState.phase.labelHi,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = when (callState.phase) {
                        CallPhase.RINGING, CallPhase.AUTO_ANSWERING -> Color(0xFFB45309)
                        CallPhase.ACTIVE -> Color(0xFF15803D)
                        else -> Color(0xFF334155)
                    }
                )
                if (callState.phoneNumber.isNotBlank()) {
                    Text(
                        text = "नंबर: ${callState.phoneNumber}",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
                Text(
                    text = callState.lastEventNoteHi,
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF475569)
                )
                if (callState.activeCall != null) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (callState.phase == CallPhase.RINGING || callState.phase == CallPhase.AUTO_ANSWERING) {
                            Button(onClick = onAnswerNow) { Text("अभी रिसीव करें") }
                        }
                        OutlinedButton(onClick = onDisconnectCall) { Text("कॉल काटें") }
                    }
                }
            }

            // Auto Answer Settings
            SectionCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Auto Answer (अपने आप कॉल उठाएँ)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = if (isDefaultDialer) "Default Phone App सक्रिय — वास्तव में काम करता है।"
                            else "इसके लिए नीचे Default Phone App चुनना जरूरी है।",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFF475569)
                        )
                    }
                    Switch(
                        checked = settings.autoAnswerEnabled,
                        onCheckedChange = onToggleAutoAnswer
                    )
                }

                HorizontalDivider(color = Color(0xFFE2E8F0))

                Column {
                    Text(
                        text = "कॉल उठाने में देरी: ${settings.autoAnswerDelaySeconds} सेकंड",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium
                    )
                    Slider(
                        value = settings.autoAnswerDelaySeconds.toFloat(),
                        onValueChange = { onChangeAutoAnswerDelay(it.roundToInt()) },
                        valueRange = 0f..5f,
                        steps = 4
                    )
                }
            }

            // Welcome Message & Audio Studio
            SectionCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Welcome Message",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = "ऑडियो रिकॉर्ड करें या MP3/WAV फाइल सेव करें।",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFF475569)
                        )
                    }
                    Switch(
                        checked = settings.welcomeAudioEnabled,
                        onCheckedChange = onToggleWelcomeAudio
                    )
                }

                Surface(
                    color = Color(0xFFF1F5F9),
                    shape = MaterialTheme.shapes.small,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = stringResource(id = R.string.welcome_message_text),
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF1E293B),
                        modifier = Modifier.padding(12.dp)
                    )
                }

                Text(
                    text = if (settings.audioFileName.isNotBlank()) {
                        "चुनी गई फ़ाइल: ${settings.audioFileName}"
                    } else {
                        "अभी कोई ऑडियो फ़ाइल नहीं चुनी गई है।"
                    },
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Medium
                )

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onToggleRecord,
                        colors = if (isRecording) ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
                        else ButtonDefaults.buttonColors()
                    ) {
                        Text(if (isRecording) "रिकॉर्डिंग रोकें" else "आवाज़ रिकॉर्ड करें")
                    }
                    OutlinedButton(onClick = onPickAudioFile) {
                        Text("MP3/WAV चुनें")
                    }
                }

                if (settings.audioFilePath.isNotBlank()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = onTogglePreview) {
                            Text(if (isPreviewPlaying) "रोकें" else "सुनकर जाँचें")
                        }
                        OutlinedButton(onClick = onClearAudio) {
                            Text("फ़ाइल हटाएँ")
                        }
                    }
                }

                HorizontalDivider(color = Color(0xFFE2E8F0))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "कॉल पर स्थानीय स्पीकर टेस्ट (वैकल्पिक)",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "ऑडियो केवल आपके फोन के स्पीकर पर बजेगा — यह Jio Uplink इंजेक्शन नहीं है।",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFFB45309)
                        )
                    }
                    Switch(
                        checked = settings.localSpeakerPlaybackOnAnswer,
                        onCheckedChange = onToggleLocalSpeakerTest
                    )
                }
            }

            // Permissions & Vivo Y39 5G Background Controls
            SectionCard {
                Text(
                    text = "अनुमतियाँ और बैकग्राउंड सेटिंग्स (Vivo Y39 5G)",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                StatusRow("Default Phone App (ROLE_DIALER)", isDefaultDialer)
                StatusRow("Runtime Permissions (Phone, Call Log, Mic)", allPermissionsGranted)
                StatusRow("Battery Optimization छूट (Background)", isBatteryIgnored)

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = onRequestDefaultDialer) { Text("Default Dialer बनाएँ") }
                    OutlinedButton(onClick = onRequestPermissions) { Text("अनुमतियाँ दें") }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = onOpenBatterySettings) { Text("बैटरी सेटिंग्स") }
                    OutlinedButton(onClick = onOpenAppInfo) { Text("App Info") }
                    OutlinedButton(onClick = onRefreshStatus) { Text("रीफ्रेश") }
                }
                Text(
                    text = "Vivo Funtouch OS 15 सुझाव: App Info > Battery > Background power consumption में 'Unrestricted' और 'Autostart' चालू रखें ताकि ऐप बंद न हो।",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF475569)
                )
            }

            if (feedbackMessage.isNotBlank()) {
                SectionCard(borderColor = Color(0xFFBFDBFE), bgColor = Color(0xFFEFF6FF)) {
                    Text(
                        text = feedbackMessage,
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF1E3A8A)
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
private fun SectionCard(
    borderColor: Color = Color(0xFFE2E8F0),
    bgColor: Color = Color.White,
    content: @Composable () -> Unit,
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = bgColor,
        shape = MaterialTheme.shapes.medium,
        border = BorderStroke(1.dp, borderColor)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            content()
        }
    }
}

@Composable
private fun StatusRow(label: String, granted: Boolean) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
        Text(
            text = if (granted) "चालू" else "बंद",
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.SemiBold,
            color = if (granted) Color(0xFF15803D) else Color(0xFFB91C1C)
        )
    }
}
