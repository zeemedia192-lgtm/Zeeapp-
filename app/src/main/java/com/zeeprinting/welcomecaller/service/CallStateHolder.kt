package com.zeeprinting.welcomecaller.service

import android.telecom.Call
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class CallPhase(val labelHi: String) {
    IDLE("कोई कॉल नहीं (Idle)"),
    RINGING("कॉल आ रही है (Ringing)"),
    AUTO_ANSWERING("अपने आप रिसीव हो रही है..."),
    ACTIVE("कॉल चालू है (Active)"),
    DISCONNECTED("कॉल समाप्त हुई"),
}

data class LiveCallState(
    val phase: CallPhase = CallPhase.IDLE,
    val phoneNumber: String = "",
    val lastEventNoteHi: String = "इनकमिंग कॉल की प्रतीक्षा में।",
    val isSpeakerOn: Boolean = false,
    val isMuted: Boolean = false,
    val isLocalAudioPlaying: Boolean = false,
    val activeCall: Call? = null,
)

object CallStateHolder {
    private val _state = MutableStateFlow(LiveCallState())
    val state: StateFlow<LiveCallState> = _state.asStateFlow()

    fun update(transform: (LiveCallState) -> LiveCallState) {
        _state.value = transform(_state.value)
    }

    fun reset() {
        _state.value = LiveCallState(
            phase = CallPhase.IDLE,
            lastEventNoteHi = "इनकमिंग कॉल की प्रतीक्षा में।"
        )
    }
}
