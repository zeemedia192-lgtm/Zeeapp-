package com.zeeprinting.welcomecaller

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.zeeprinting.welcomecaller.audio.WelcomeAudioManager
import com.zeeprinting.welcomecaller.data.AppPreferences
import com.zeeprinting.welcomecaller.service.CallStateHolder
import com.zeeprinting.welcomecaller.ui.ZeeCallerScreen
import com.zeeprinting.welcomecaller.ui.theme.ZeeWelcomeCallerTheme
import com.zeeprinting.welcomecaller.util.PermissionHelper
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val preferences = AppPreferences(applicationContext)
        val audioManager = WelcomeAudioManager(applicationContext)

        setContent {
            ZeeWelcomeCallerTheme {
                val scope = rememberCoroutineScope()
                val settings by preferences.settingsFlow.collectAsState(
                    initial = com.zeeprinting.welcomecaller.data.CallerSettings()
                )
                val callState by CallStateHolder.state.collectAsState()

                var permissionMap by remember {
                    mutableStateOf(PermissionHelper.arePermissionsGranted(this))
                }
                var isDefaultDialer by remember {
                    mutableStateOf(PermissionHelper.isDefaultDialer(this))
                }
                var isBatteryIgnored by remember {
                    mutableStateOf(PermissionHelper.isBatteryOptimizationIgnored(this))
                }
                var isRecording by remember { mutableStateOf(false) }
                var isPreviewPlaying by remember { mutableStateOf(false) }
                var feedbackMessage by remember { mutableStateOf("") }

                val permissionLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestMultiplePermissions()
                ) {
                    permissionMap = PermissionHelper.arePermissionsGranted(this)
                    feedbackMessage = if (permissionMap.values.all { it }) {
                        "सभी आवश्यक अनुमतियाँ प्राप्त हो गई हैं।"
                    } else {
                        "कुछ अनुमतियाँ अभी भी बंद हैं। कृपया सेटिंग्स में अनुमति दें।"
                    }
                }

                val roleLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.StartActivityForResult()
                ) {
                    isDefaultDialer = PermissionHelper.isDefaultDialer(this)
                    feedbackMessage = if (isDefaultDialer) {
                        "Zee Welcome Caller अब Default Phone App है। Auto Answer काम कर सकता है।"
                    } else {
                        "Default Phone Role नहीं दिया गया — Android 15 में इसके बिना Auto Answer काम नहीं करेगा।"
                    }
                }

                val pickAudioLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.OpenDocument()
                ) { uri ->
                    if (uri != null) {
                        val imported = audioManager.importAudioFromUri(uri)
                        if (imported != null) {
                            val (path, name) = imported
                            scope.launch {
                                preferences.setAudioFile(path, name)
                                feedbackMessage = "ऑडियो फ़ाइल सेव हुई: $name"
                            }
                        } else {
                            feedbackMessage = "ऑडियो फ़ाइल पढ़ने में समस्या आई।"
                        }
                    }
                }

                LaunchedEffect(Unit) {
                    permissionMap = PermissionHelper.arePermissionsGranted(this@MainActivity)
                    isDefaultDialer = PermissionHelper.isDefaultDialer(this@MainActivity)
                    isBatteryIgnored = PermissionHelper.isBatteryOptimizationIgnored(this@MainActivity)
                }

                ZeeCallerScreen(
                    settings = settings,
                    callState = callState,
                    permissionMap = permissionMap,
                    isDefaultDialer = isDefaultDialer,
                    isBatteryIgnored = isBatteryIgnored,
                    isRecording = isRecording,
                    isPreviewPlaying = isPreviewPlaying,
                    feedbackMessage = feedbackMessage,
                    onRequestPermissions = {
                        permissionLauncher.launch(PermissionHelper.requiredRuntimePermissions())
                    },
                    onRequestDefaultDialer = {
                        roleLauncher.launch(PermissionHelper.createDefaultDialerIntent(this))
                    },
                    onOpenBatterySettings = {
                        try {
                            startActivity(PermissionHelper.createBatteryOptimizationIntent(this))
                        } catch (_: Exception) {
                            startActivity(PermissionHelper.createAppDetailsIntent(this))
                        }
                    },
                    onOpenAppInfo = {
                        startActivity(PermissionHelper.createAppDetailsIntent(this))
                    },
                    onRefreshStatus = {
                        permissionMap = PermissionHelper.arePermissionsGranted(this)
                        isDefaultDialer = PermissionHelper.isDefaultDialer(this)
                        isBatteryIgnored = PermissionHelper.isBatteryOptimizationIgnored(this)
                    },
                    onToggleAutoAnswer = { enabled ->
                        scope.launch { preferences.setAutoAnswerEnabled(enabled) }
                    },
                    onChangeAutoAnswerDelay = { sec ->
                        scope.launch { preferences.setAutoAnswerDelay(sec) }
                    },
                    onToggleWelcomeAudio = { enabled ->
                        scope.launch { preferences.setWelcomeAudioEnabled(enabled) }
                    },
                    onToggleLocalSpeakerTest = { enabled ->
                        scope.launch { preferences.setLocalSpeakerPlaybackOnAnswer(enabled) }
                    },
                    onToggleRecord = {
                        if (!isRecording) {
                            if (permissionMap[android.Manifest.permission.RECORD_AUDIO] != true) {
                                permissionLauncher.launch(arrayOf(android.Manifest.permission.RECORD_AUDIO))
                            } else {
                                try {
                                    audioManager.startRecording()
                                    isRecording = true
                                    feedbackMessage = "रिकॉर्डिंग चालू है... अपना हिंदी Welcome Message बोलें।"
                                } catch (e: Exception) {
                                    feedbackMessage = "रिकॉर्डिंग शुरू नहीं हो सकी: ${e.localizedMessage}"
                                }
                            }
                        } else {
                            val saved = audioManager.stopRecording()
                            isRecording = false
                            if (saved != null) {
                                scope.launch {
                                    preferences.setAudioFile(saved.absolutePath, "रिकॉर्डेड संदेश (M4A)")
                                    feedbackMessage = "रिकॉर्डिंग सुरक्षित सेव हो गई।"
                                }
                            } else {
                                feedbackMessage = "रिकॉर्डिंग बहुत छोटी थी या सेव नहीं हो सकी।"
                            }
                        }
                    },
                    onPickAudioFile = {
                        pickAudioLauncher.launch(arrayOf("audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/*"))
                    },
                    onTogglePreview = {
                        if (isPreviewPlaying) {
                            audioManager.stopPlayback()
                            isPreviewPlaying = false
                        } else if (settings.audioFilePath.isNotBlank()) {
                            isPreviewPlaying = true
                            audioManager.playLocalPreview(
                                filePath = settings.audioFilePath,
                                onFinished = { isPreviewPlaying = false },
                                onError = { err ->
                                    isPreviewPlaying = false
                                    feedbackMessage = err
                                }
                            )
                        }
                    },
                    onClearAudio = {
                        audioManager.stopPlayback()
                        isPreviewPlaying = false
                        scope.launch {
                            preferences.clearAudioFile()
                            feedbackMessage = "ऑडियो फ़ाइल हटा दी गई।"
                        }
                    },
                    onAnswerNow = {
                        callState.activeCall?.answer(android.telecom.VideoProfile.STATE_AUDIO_ONLY)
                    },
                    onDisconnectCall = {
                        callState.activeCall?.disconnect()
                    },
                )
            }
        }
    }
}
