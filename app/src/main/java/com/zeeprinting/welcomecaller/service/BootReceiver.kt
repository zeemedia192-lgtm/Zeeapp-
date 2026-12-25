package com.zeeprinting.welcomecaller.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.zeeprinting.welcomecaller.data.AppPreferences
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (
            intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_LOCKED_BOOT_COMPLETED
        ) {
            val pendingResult = goAsync()
            CoroutineScope(Dispatchers.IO).launch {
                try {
                    val settings = AppPreferences(context.applicationContext).settingsFlow.first()
                    CallStateHolder.update {
                        it.copy(
                            lastEventNoteHi = if (settings.autoAnswerEnabled) {
                                "फोन रीस्टार्ट के बाद Auto Answer सेटिंग सुरक्षित है (Default Dialer होने पर सक्रिय)।"
                            } else {
                                "फोन रीस्टार्ट के बाद ऐप तैयार है। Auto Answer वर्तमान में बंद है।"
                            }
                        )
                    }
                } finally {
                    pendingResult.finish()
                }
            }
        }
    }
}
