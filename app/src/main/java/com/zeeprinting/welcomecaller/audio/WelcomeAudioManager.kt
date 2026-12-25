package com.zeeprinting.welcomecaller.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import java.io.File
import java.io.FileOutputStream

/**
 * Important Technical Note (Android 15 / Vivo Y39 5G):
 * MediaPlayer plays audio ONLY to the local device output (earpiece, speaker, or headset).
 * Public Android APIs do NOT permit injecting this audio stream into the cellular
 * Jio VoLTE/5G uplink path so the remote caller hears it cleanly.
 */
class WelcomeAudioManager(private val context: Context) {

    private var recorder: MediaRecorder? = null
    private var player: MediaPlayer? = null
    private var recordingTarget: File? = null

    fun startRecording(): File {
        stopPlayback()
        stopRecording()

        val outFile = File(context.filesDir, "zee_welcome_recorded.m4a")
        if (outFile.exists()) outFile.delete()

        val mediaRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            MediaRecorder(context)
        } else {
            @Suppress("DEPRECATION")
            MediaRecorder()
        }

        mediaRecorder.apply {
            setAudioSource(MediaRecorder.AudioSource.MIC)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            setAudioEncodingBitRate(96_000)
            setAudioSamplingRate(44_100)
            setOutputFile(outFile.absolutePath)
            prepare()
            start()
        }

        recorder = mediaRecorder
        recordingTarget = outFile
        return outFile
    }

    fun stopRecording(): File? {
        val r = recorder ?: return null
        return try {
            r.stop()
            r.release()
            recorder = null
            recordingTarget
        } catch (_: RuntimeException) {
            r.release()
            recorder = null
            recordingTarget?.delete()
            null
        }
    }

    fun importAudioFromUri(uri: Uri): Pair<String, String>? {
        return try {
            val displayName = queryDisplayName(uri) ?: "welcome_audio.mp3"
            val ext = displayName.substringAfterLast('.', "mp3").lowercase()
            val safeExt = if (ext in listOf("mp3", "wav", "m4a", "ogg", "aac")) ext else "mp3"
            val destFile = File(context.filesDir, "zee_welcome_imported.$safeExt")

            context.contentResolver.openInputStream(uri)?.use { input ->
                FileOutputStream(destFile).use { output ->
                    input.copyTo(output)
                }
            } ?: return null

            destFile.absolutePath to displayName
        } catch (_: Exception) {
            null
        }
    }

    fun playLocalPreview(
        filePath: String,
        forSpeakerTest: Boolean = false,
        onFinished: () -> Unit = {},
        onError: (String) -> Unit = {},
    ) {
        stopPlayback()
        val file = File(filePath)
        if (!file.exists()) {
            onError("ऑडियो फ़ाइल नहीं मिली। कृपया दोबारा रिकॉर्ड करें या MP3/WAV चुनें।")
            return
        }

        try {
            val mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(
                            if (forSpeakerTest) AudioAttributes.USAGE_MEDIA
                            else AudioAttributes.USAGE_MEDIA
                        )
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                setDataSource(file.absolutePath)
                setOnCompletionListener {
                    stopPlayback()
                    onFinished()
                }
                setOnErrorListener { _, _, _ ->
                    stopPlayback()
                    onError("इस ऑडियो फ़ाइल को चलाया नहीं जा सका।")
                    true
                }
                prepare()
                start()
            }
            player = mp
        } catch (e: Exception) {
            stopPlayback()
            onError(e.localizedMessage ?: "ऑडियो चलाने में त्रुटि।")
        }
    }

    fun stopPlayback() {
        player?.let {
            try {
                if (it.isPlaying) it.stop()
            } catch (_: IllegalStateException) {
            }
            it.release()
        }
        player = null
    }

    private fun queryDisplayName(uri: Uri): String? {
        return context.contentResolver.query(
            uri,
            arrayOf(OpenableColumns.DISPLAY_NAME),
            null,
            null,
            null
        )?.use { cursor ->
            if (cursor.moveToFirst()) cursor.getString(0) else null
        }
    }
}
