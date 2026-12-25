package com.zeeprinting.welcomecaller.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "zee_caller_prefs")

data class CallerSettings(
    val autoAnswerEnabled: Boolean = false,
    val autoAnswerDelaySeconds: Int = 2,
    val welcomeAudioEnabled: Boolean = true,
    val localSpeakerPlaybackOnAnswer: Boolean = false,
    val audioFilePath: String = "",
    val audioFileName: String = "",
    val lastSavedAtMillis: Long = 0L,
)

class AppPreferences(private val context: Context) {

    private object Keys {
        val AUTO_ANSWER_ENABLED = booleanPreferencesKey("auto_answer_enabled")
        val AUTO_ANSWER_DELAY_SEC = intPreferencesKey("auto_answer_delay_sec")
        val WELCOME_AUDIO_ENABLED = booleanPreferencesKey("welcome_audio_enabled")
        val LOCAL_SPEAKER_PLAYBACK = booleanPreferencesKey("local_speaker_playback")
        val AUDIO_FILE_PATH = stringPreferencesKey("audio_file_path")
        val AUDIO_FILE_NAME = stringPreferencesKey("audio_file_name")
        val LAST_SAVED_MS = stringPreferencesKey("last_saved_ms")
    }

    val settingsFlow: Flow<CallerSettings> = context.dataStore.data.map { prefs ->
        CallerSettings(
            autoAnswerEnabled = prefs[Keys.AUTO_ANSWER_ENABLED] ?: false,
            autoAnswerDelaySeconds = (prefs[Keys.AUTO_ANSWER_DELAY_SEC] ?: 2).coerceIn(0, 5),
            welcomeAudioEnabled = prefs[Keys.WELCOME_AUDIO_ENABLED] ?: true,
            localSpeakerPlaybackOnAnswer = prefs[Keys.LOCAL_SPEAKER_PLAYBACK] ?: false,
            audioFilePath = prefs[Keys.AUDIO_FILE_PATH] ?: "",
            audioFileName = prefs[Keys.AUDIO_FILE_NAME] ?: "",
            lastSavedAtMillis = prefs[Keys.LAST_SAVED_MS]?.toLongOrNull() ?: 0L,
        )
    }

    suspend fun setAutoAnswerEnabled(enabled: Boolean) {
        context.dataStore.edit {
            it[Keys.AUTO_ANSWER_ENABLED] = enabled
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }

    suspend fun setAutoAnswerDelay(seconds: Int) {
        context.dataStore.edit {
            it[Keys.AUTO_ANSWER_DELAY_SEC] = seconds.coerceIn(0, 5)
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }

    suspend fun setWelcomeAudioEnabled(enabled: Boolean) {
        context.dataStore.edit {
            it[Keys.WELCOME_AUDIO_ENABLED] = enabled
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }

    suspend fun setLocalSpeakerPlaybackOnAnswer(enabled: Boolean) {
        context.dataStore.edit {
            it[Keys.LOCAL_SPEAKER_PLAYBACK] = enabled
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }

    suspend fun setAudioFile(path: String, displayName: String) {
        context.dataStore.edit {
            it[Keys.AUDIO_FILE_PATH] = path
            it[Keys.AUDIO_FILE_NAME] = displayName
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }

    suspend fun clearAudioFile() {
        context.dataStore.edit {
            it[Keys.AUDIO_FILE_PATH] = ""
            it[Keys.AUDIO_FILE_NAME] = ""
            it[Keys.LAST_SAVED_MS] = System.currentTimeMillis().toString()
        }
    }
}
