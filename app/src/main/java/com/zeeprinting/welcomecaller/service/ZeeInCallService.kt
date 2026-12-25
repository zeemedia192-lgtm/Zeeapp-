package com.zeeprinting.welcomecaller.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.telecom.Call
import android.telecom.CallAudioState
import android.telecom.InCallService
import android.telecom.VideoProfile
import androidx.core.app.NotificationCompat
import com.zeeprinting.welcomecaller.MainActivity
import com.zeeprinting.welcomecaller.R
import com.zeeprinting.welcomecaller.audio.WelcomeAudioManager
import com.zeeprinting.welcomecaller.data.AppPreferences
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

/**
 * Official Android 15 Telecom InCallService.
 *
 * REAL WORKING CAPABILITIES:
 *  - Detects incoming Jio SIM calls when user sets this app as Default Phone App (ROLE_DIALER).
 *  - Automatically answers incoming calls after user's chosen delay (0-5 seconds) using call.answer().
 *  - Tracks live call state, mute, speakerphone, and disconnect controls.
 *
 * HARDWARE / OS LIMITATION (HONEST DISCLOSURE):
 *  - Android blocks third-party apps from injecting audio directly into the cellular uplink.
 *  - If user enables "Local Speaker Playback Test", audio plays ONLY on the phone's own speaker.
 *    It is NOT guaranteed to be heard cleanly by the caller over Jio VoLTE/5G.
 */
class ZeeInCallService : InCallService() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var preferences: AppPreferences
    private lateinit var audioManager: WelcomeAudioManager
    private var autoAnswerJob: Job? = null
    private var trackedCall: Call? = null

    private val callCallback = object : Call.Callback() {
        override fun onStateChanged(call: Call, state: Int) {
            handleCallState(call, state)
        }
    }

    override fun onCreate() {
        super.onCreate()
        preferences = AppPreferences(applicationContext)
        audioManager = WelcomeAudioManager(applicationContext)
        createNotificationChannel()
    }

    override fun onCallAdded(call: Call) {
        super.onCallAdded(call)
        trackedCall?.unregisterCallback(callCallback)
        trackedCall = call
        call.registerCallback(callCallback)

        val number = call.details?.handle?.schemeSpecificPart.orEmpty().ifBlank { "अज्ञात नंबर" }
        showCallForegroundNotification("इनकमिंग कॉल: $number")
        handleCallState(call, call.state)
    }

    override fun onCallRemoved(call: Call) {
        super.onCallRemoved(call)
        autoAnswerJob?.cancel()
        audioManager.stopPlayback()
        call.unregisterCallback(callCallback)
        if (trackedCall == call) {
            trackedCall = null
        }
        CallStateHolder.update {
            it.copy(
                phase = CallPhase.DISCONNECTED,
                isLocalAudioPlaying = false,
                activeCall = null,
                lastEventNoteHi = "कॉल समाप्त हुई। अगली कॉल के लिए तैयार।"
            )
        }
        stopForeground(STOP_FOREGROUND_REMOVE)
    }

    override fun onCallAudioStateChanged(audioState: CallAudioState?) {
        super.onCallAudioStateChanged(audioState)
        if (audioState != null) {
            CallStateHolder.update {
                it.copy(
                    isSpeakerOn = audioState.route == CallAudioState.ROUTE_SPEAKER,
                    isMuted = audioState.isMuted
                )
            }
        }
    }

    private fun handleCallState(call: Call, state: Int) {
        val number = call.details?.handle?.schemeSpecificPart.orEmpty().ifBlank { "अज्ञात नंबर" }

        when (state) {
            Call.STATE_RINGING -> {
                CallStateHolder.update {
                    it.copy(
                        phase = CallPhase.RINGING,
                        phoneNumber = number,
                        activeCall = call,
                        lastEventNoteHi = "Jio SIM पर कॉल आ रही है: $number"
                    )
                }
                scheduleAutoAnswerIfEnabled(call)
            }

            Call.STATE_ACTIVE -> {
                autoAnswerJob?.cancel()
                CallStateHolder.update {
                    it.copy(
                        phase = CallPhase.ACTIVE,
                        phoneNumber = number,
                        activeCall = call,
                        lastEventNoteHi = "कॉल चालू है।"
                    )
                }
                maybeRunLocalSpeakerPlaybackTest()
            }

            Call.STATE_DISCONNECTED -> {
                autoAnswerJob?.cancel()
                audioManager.stopPlayback()
                CallStateHolder.update {
                    it.copy(
                        phase = CallPhase.DISCONNECTED,
                        isLocalAudioPlaying = false,
                        activeCall = null,
                        lastEventNoteHi = "कॉल समाप्त हुई।"
                    )
                }
            }

            else -> Unit
        }
    }

    private fun scheduleAutoAnswerIfEnabled(call: Call) {
        autoAnswerJob?.cancel()
        autoAnswerJob = scope.launch {
            val settings = preferences.settingsFlow.first()
            if (!settings.autoAnswerEnabled) {
                CallStateHolder.update {
                    it.copy(lastEventNoteHi = "Auto Answer बंद है — कृपया मैन्युअल रूप से कॉल उठाएँ।")
                }
                return@launch
            }

            val delaySec = settings.autoAnswerDelaySeconds
            CallStateHolder.update {
                it.copy(
                    phase = CallPhase.AUTO_ANSWERING,
                    lastEventNoteHi = "${delaySec} सेकंड में कॉल अपने आप रिसीव होगी..."
                )
            }

            delay(delaySec * 1000L)
            if (call.state == Call.STATE_RINGING) {
                call.answer(VideoProfile.STATE_AUDIO_ONLY)
            }
        }
    }

    private fun maybeRunLocalSpeakerPlaybackTest() {
        scope.launch {
            val settings = preferences.settingsFlow.first()
            if (!settings.welcomeAudioEnabled || !settings.localSpeakerPlaybackOnAnswer) {
                CallStateHolder.update {
                    it.copy(
                        lastEventNoteHi = "कॉल चालू है। Android OS सीमा के कारण ग्राहक को सीधे SIM Uplink ऑडियो नहीं भेजा जा सकता।"
                    )
                }
                return@launch
            }

            if (settings.audioFilePath.isBlank()) {
                CallStateHolder.update {
                    it.copy(lastEventNoteHi = "कोई Welcome Audio फ़ाइल सेट नहीं है।")
                }
                return@launch
            }

            // Switch to speakerphone ONLY if the user explicitly opted into the local acoustic test.
            setAudioRoute(CallAudioState.ROUTE_SPEAKER)
            CallStateHolder.update {
                it.copy(
                    isLocalAudioPlaying = true,
                    lastEventNoteHi = "स्थानीय स्पीकर टेस्ट चालू है (नोट: यह सीधा Jio Uplink ऑडियो नहीं है)।"
                )
            }

            audioManager.playLocalPreview(
                filePath = settings.audioFilePath,
                forSpeakerTest = true,
                onFinished = {
                    CallStateHolder.update {
                        it.copy(
                            isLocalAudioPlaying = false,
                            lastEventNoteHi = "स्थानीय स्पीकर टेस्ट पूरा हुआ। अब आप बात कर सकते हैं।"
                        )
                    }
                },
                onError = { err ->
                    CallStateHolder.update {
                        it.copy(isLocalAudioPlaying = false, lastEventNoteHi = err)
                    }
                }
            )
        }
    }

    fun toggleSpeaker(enable: Boolean) {
        setAudioRoute(if (enable) CallAudioState.ROUTE_SPEAKER else CallAudioState.ROUTE_EARPIECE)
    }

    override fun onDestroy() {
        super.onDestroy()
        autoAnswerJob?.cancel()
        audioManager.stopPlayback()
        scope.cancel()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(NotificationManager::class.java)
            val channel = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.call_channel_name),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = getString(R.string.call_channel_desc)
            }
            manager?.createNotificationChannel(channel)
        }
    }

    private fun showCallForegroundNotification(contentText: String) {
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pi = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.sym_call_incoming)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(contentText)
            .setOngoing(true)
            .setContentIntent(pi)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL)
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    companion object {
        private const val CHANNEL_ID = "zee_welcome_call_channel"
        private const val NOTIF_ID = 1001
    }
}
