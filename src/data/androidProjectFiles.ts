export interface ProjectFile {
  path: string;
  label: string;
  category: 'Gradle & Config' | 'Manifest & Resources' | 'Kotlin Core' | 'Service & Audio' | 'Jetpack Compose UI' | 'Documentation';
  language: 'kotlin' | 'xml' | 'toml' | 'properties' | 'markdown';
  summaryHi: string;
  content: string;
}

export const WELCOME_MESSAGE_HI =
  'नमस्कार! Zee प्रिंटिंग सेंटर में आपका स्वागत है। आपकी कॉल हमारे लिए महत्वपूर्ण है। कृपया लाइन पर बने रहें, हम अभी आपसे बात करते हैं। धन्यवाद!';

export const ANDROID_PROJECT_FILES: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    label: 'settings.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summaryHi: 'प्रोजेक्ट का नाम और Google / Maven रिपॉज़िटरी सेटिंग्स।',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "ZeeWelcomeCaller"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    label: 'build.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summaryHi: 'रूट Gradle प्लगइन घोषणा (Android Gradle Plugin, Kotlin, Compose)।',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    label: 'gradle.properties',
    category: 'Gradle & Config',
    language: 'properties',
    summaryHi: 'JVM मेमोरी और AndroidX कॉन्फ़िगरेशन।',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    label: 'libs.versions.toml',
    category: 'Gradle & Config',
    language: 'toml',
    summaryHi: 'Android 15 (API 35) के साथ संगत लाइब्रेरी और प्लगइन वर्ज़न।',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
datastorePreferences = "1.1.1"
coroutinesAndroid = "1.9.0"
materialIconsExtended = "1.7.6"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended", version.ref = "materialIconsExtended" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastorePreferences" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutinesAndroid" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    label: 'app/build.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summaryHi: 'App मॉड्यूल कॉन्फ़िगरेशन: minSdk 26, targetSdk 35, Jetpack Compose और DataStore।',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.zeeprinting.welcomecaller"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.zeeprinting.welcomecaller"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    label: 'proguard-rules.pro',
    category: 'Gradle & Config',
    language: 'properties',
    summaryHi: 'बेसिक ProGuard नियम फ़ाइल।',
    content: `# Zee Welcome Caller ProGuard rules
-keep class com.zeeprinting.welcomecaller.service.ZeeInCallService { *; }
-keep class com.zeeprinting.welcomecaller.service.BootReceiver { *; }
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    label: 'AndroidManifest.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'सभी जरूरी Permissions, Default Dialer (ROLE_DIALER) Intent Filters, InCallService और BootReceiver।',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Phone & Call Permissions -->
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.READ_CALL_LOG" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.ANSWER_PHONE_CALLS" />
    <uses-permission android:name="android.permission.MANAGE_OWN_CALLS" />

    <!-- Audio Recording & Routing -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <!-- Background & Reboot Persistence (Android 14/15 Compliant) -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_PHONE_CALL" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <uses-feature
        android:name="android.hardware.telephony"
        android:required="false" />
    <uses-feature
        android:name="android.hardware.microphone"
        android:required="false" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.ZeeWelcomeCaller">

        <!-- Main Activity also declares ACTION_DIAL intent filters so Android 15
             RoleManager.ROLE_DIALER accepts this app as a Default Phone App -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:showOnLockScreen="true"
            android:turnScreenOn="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <intent-filter>
                <action android:name="android.intent.action.DIAL" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>

            <intent-filter>
                <action android:name="android.intent.action.DIAL" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="tel" />
            </intent-filter>

            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <action android:name="android.intent.action.DIAL" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="tel" />
            </intent-filter>
        </activity>

        <!-- Official Telecom InCallService: Required for real Auto-Answer on Android 15 -->
        <service
            android:name=".service.ZeeInCallService"
            android:exported="true"
            android:foregroundServiceType="phoneCall"
            android:permission="android.permission.BIND_INCALL_SERVICE">
            <meta-data
                android:name="android.telecom.IN_CALL_SERVICE_UI"
                android:value="true" />
            <intent-filter>
                <action android:name="android.telecom.InCallService" />
            </intent-filter>
        </service>

        <!-- Keeps settings notification/state ready after phone restart -->
        <receiver
            android:name=".service.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    label: 'strings.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'ऐप का नाम और आपका पूरा हिंदी Welcome Message टेक्स्ट।',
    content: `<resources>
    <string name="app_name">Zee Welcome Caller</string>
    <string name="welcome_message_text">नमस्कार! Zee प्रिंटिंग सेंटर में आपका स्वागत है। आपकी कॉल हमारे लिए महत्वपूर्ण है। कृपया लाइन पर बने रहें, हम अभी आपसे बात करते हैं। धन्यवाद!</string>
    <string name="call_channel_name">Incoming Call Status</string>
    <string name="call_channel_desc">Zee Welcome Caller की सक्रिय कॉल स्थिति और ऑटो-आंसर सूचनाएँ</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    label: 'themes.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'बेसिक Material Light थीम।',
    content: `<resources>
    <style name="Theme.ZeeWelcomeCaller" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/data/AppPreferences.kt',
    label: 'AppPreferences.kt',
    category: 'Kotlin Core',
    language: 'kotlin',
    summaryHi: 'Jetpack DataStore से सेटिंग्स सेव करता है — फोन Restart होने के बाद भी सभी सेटिंग्स सुरक्षित रहती हैं।',
    content: `package com.zeeprinting.welcomecaller.data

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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/util/PermissionHelper.kt',
    label: 'PermissionHelper.kt',
    category: 'Kotlin Core',
    language: 'kotlin',
    summaryHi: 'Runtime Permissions, Android 15 ROLE_DIALER (Default Phone App) और Vivo बैटरी सेटिंग्स हेल्पर।',
    content: `package com.zeeprinting.welcomecaller.util

import android.Manifest
import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import android.telecom.TelecomManager
import androidx.core.content.ContextCompat

object PermissionHelper {

    fun requiredRuntimePermissions(): Array<String> {
        val list = mutableListOf(
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.READ_CALL_LOG,
            Manifest.permission.CALL_PHONE,
            Manifest.permission.ANSWER_PHONE_CALLS,
            Manifest.permission.RECORD_AUDIO,
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            list.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        return list.toTypedArray()
    }

    fun arePermissionsGranted(context: Context): Map<String, Boolean> {
        return requiredRuntimePermissions().associateWith { permission ->
            ContextCompat.checkSelfPermission(context, permission) ==
                PackageManager.PERMISSION_GRANTED
        }
    }

    fun isDefaultDialer(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val roleManager = context.getSystemService(RoleManager::class.java)
            roleManager?.isRoleHeld(RoleManager.ROLE_DIALER) == true
        } else {
            val telecom = context.getSystemService(TelecomManager::class.java)
            telecom?.defaultDialerPackage == context.packageName
        }
    }

    fun createDefaultDialerIntent(context: Context): Intent {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val roleManager = context.getSystemService(RoleManager::class.java)
            roleManager?.createRequestRoleIntent(RoleManager.ROLE_DIALER)
                ?: Intent(TelecomManager.ACTION_CHANGE_DEFAULT_DIALER).apply {
                    putExtra(TelecomManager.EXTRA_CHANGE_DEFAULT_DIALER_PACKAGE_NAME, context.packageName)
                }
        } else {
            Intent(TelecomManager.ACTION_CHANGE_DEFAULT_DIALER).apply {
                putExtra(TelecomManager.EXTRA_CHANGE_DEFAULT_DIALER_PACKAGE_NAME, context.packageName)
            }
        }
    }

    fun isBatteryOptimizationIgnored(context: Context): Boolean {
        val pm = context.getSystemService(PowerManager::class.java)
        return pm?.isIgnoringBatteryOptimizations(context.packageName) == true
    }

    fun createBatteryOptimizationIntent(context: Context): Intent {
        return Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
            data = Uri.parse("package:\${context.packageName}")
        }
    }

    fun createAppDetailsIntent(context: Context): Intent {
        return Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:\${context.packageName}")
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/service/CallStateHolder.kt',
    label: 'CallStateHolder.kt',
    category: 'Service & Audio',
    language: 'kotlin',
    summaryHi: 'InCallService से UI को रीयल-टाइम Incoming Call स्थिति (Ringing / Active / Ended) भेजने वाला StateHolder।',
    content: `package com.zeeprinting.welcomecaller.service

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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/audio/WelcomeAudioManager.kt',
    label: 'WelcomeAudioManager.kt',
    category: 'Service & Audio',
    language: 'kotlin',
    summaryHi: 'आवाज़ रिकॉर्डिंग (MediaRecorder), MP3/WAV फाइल इम्पोर्ट (SAF) और स्थानीय MediaPlayer टेस्ट प्लेबैक।',
    content: `package com.zeeprinting.welcomecaller.audio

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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/service/ZeeInCallService.kt',
    label: 'ZeeInCallService.kt',
    category: 'Service & Audio',
    language: 'kotlin',
    summaryHi: 'आधिकारिक Android Telecom InCallService: Default Dialer Role के साथ वास्तविक Auto-Answer और लाइव कॉल कंट्रोल।',
    content: `package com.zeeprinting.welcomecaller.service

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
                    lastEventNoteHi = "\${delaySec} सेकंड में कॉल अपने आप रिसीव होगी..."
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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/service/BootReceiver.kt',
    label: 'BootReceiver.kt',
    category: 'Service & Audio',
    language: 'kotlin',
    summaryHi: 'फोन Restart होने पर सिस्टम द्वारा Receiver को जगाता है; DataStore सेटिंग्स पहले से सुरक्षित रहती हैं।',
    content: `package com.zeeprinting.welcomecaller.service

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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/ui/theme/Theme.kt',
    label: 'Theme.kt',
    category: 'Jetpack Compose UI',
    language: 'kotlin',
    summaryHi: 'साफ और पढ़ने योग्य Material 3 लाइट कलर पैलेट।',
    content: `package com.zeeprinting.welcomecaller.ui.theme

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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/MainActivity.kt',
    label: 'MainActivity.kt',
    category: 'Jetpack Compose UI',
    language: 'kotlin',
    summaryHi: 'Compose UI होस्ट, Activity Result Launchers (Permissions, ROLE_DIALER, SAF MP3/WAV Picker)।',
    content: `package com.zeeprinting.welcomecaller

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
                                    feedbackMessage = "रिकॉर्डिंग शुरू नहीं हो सकी: \${e.localizedMessage}"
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
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/welcomecaller/ui/ZeeCallerScreen.kt',
    label: 'ZeeCallerScreen.kt',
    category: 'Jetpack Compose UI',
    language: 'kotlin',
    summaryHi: 'साफ़, सरल हिंदी Jetpack Compose इंटरफ़ेस — कोई नकली बटन या झूठा दावा नहीं।',
    content: `package com.zeeprinting.welcomecaller.ui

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
                        text = "नंबर: \${callState.phoneNumber}",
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
                        text = "कॉल उठाने में देरी: \${settings.autoAnswerDelaySeconds} सेकंड",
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
                        "चुनी गई फ़ाइल: \${settings.audioFileName}"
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
`,
  },
  {
    path: 'README_APK_BUILD_HI.md',
    label: 'README_APK_BUILD_HI.md',
    category: 'Documentation',
    language: 'markdown',
    summaryHi: 'Android Studio और Command Line से Debug/Release APK बनाने व Vivo Y39 5G पर टेस्ट करने की पूरी हिंदी गाइड।',
    content: `# Zee Welcome Caller — APK बनाने और Vivo Y39 5G पर टेस्ट करने की गाइड

## 1. महत्वपूर्ण तकनीकी सच्चाई (Feasibility Summary)
- **डिवाइस:** Vivo Y39 5G (Android 15 · Funtouch OS 15 · Qualcomm Snapdragon 4 Gen 2)
- **सिम:** Jio VoLTE / 5G
- **Auto Answer (` + "`InCallService`" + ` + ` + "`ROLE_DIALER`" + `):** ✅ **संभव है।**
- **Incoming Call Status, Settings Persistence (DataStore), Recording/MP3 Picker:** ✅ **संभव है।**
- **Jio SIM कॉल के Uplink में ग्राहक को सीधे MP3/WAV Welcome Message सुनाना:** ❌ **आधिकारिक Android APIs से संभव नहीं है।** Android Audio HAL और Qualcomm DSP सुरक्षा के कारण सामान्य ऐप कॉल ऑडियो पाथ में अपना ऑडियो इंजेक्ट नहीं कर सकते।

## 2. APK कैसे बनाएँ (तरीका 1: Android Studio)
1. डाउनलोड की गई ` + "`ZeeWelcomeCaller-AndroidProject.zip`" + ` को Extract करें।
2. **Android Studio (Ladybug 2024.2+ या नया)** खोलें।
3. **File → Open** पर क्लिक करें और Extract किया गया ` + "`ZeeWelcomeCaller`" + ` फ़ोल्डर चुनें।
4. Gradle Sync पूरा होने दें (इंटरनेट चालू रखें और JDK 17 सुनिश्चित करें)।
5. ऊपर मेनू में जाएँ: **Build → Build Bundle(s) / APK(s) → Build APK(s)**।
6. बनने के बाद APK यहाँ मिलेगी:
   ` + "`app/build/outputs/apk/debug/app-debug.apk`" + `

## 3. APK कैसे बनाएँ (तरीका 2: Command Line)
` + "```bash" + `
cd ZeeWelcomeCaller
./gradlew assembleDebug
` + "```" + `
(Windows में: ` + "`gradlew.bat assembleDebug`" + ` — यदि ` + "`gradlew`" + ` फ़ाइल नहीं है तो Android Studio में एक बार ओपन करने पर अपने आप बन जाती है।)

## 4. Vivo Y39 5G पर इंस्टॉल व टेस्ट कैसे करें
1. **Settings → About phone → Software information → Build number** पर 7 बार टैप करके Developer options चालू करें।
2. **Settings → System → Developer options → USB debugging** ON करें।
3. फोन को USB से जोड़ें या ` + "`app-debug.apk`" + ` को फोन में कॉपी करके इंस्टॉल करें।
4. ऐप खोलें और:
   - **"Default Dialer बनाएँ"** दबाकर **Zee Welcome Caller** चुनें।
   - **"अनुमतियाँ दें"** दबाकर Phone, Call Log, Microphone और Notification की अनुमति दें।
   - **App Info → Battery → Background power consumption → Unrestricted** और **Autostart ON** करें।
5. दूसरे फोन से अपने Jio नंबर पर कॉल करके जाँचें:
   - **जाँच A (Auto Answer):** चुने गए समय (0–5 सेकंड) के बाद कॉल अपने आप रिसीव होगी।
   - **जाँच B (Audio Limitation Proof):** बिना स्पीकर टेस्ट के ग्राहक को रिकॉर्डेड ऑडियो बिल्कुल नहीं सुनाई देगा; यदि आप वैकल्पिक स्पीकर टेस्ट ON भी करते हैं, तो आवाज सिर्फ़ फोन के स्पीकर से निकलेगी और इको/कैंसिलेशन के कारण ग्राहक तक साफ नहीं पहुँचेगी।

## 5. असली ग्राहक को साफ़ Welcome Message सुनाने का सही समाधान
1. **Cloud IVR (Exotel / MyOperator / Knowlarity / Tata Tele):** Jio नंबर पर कॉल फ़ॉरवर्डिंग (` + "`*21*<virtual-number>#`" + `) लगाएँ — ग्राहक को 100% HD Welcome Message सुनाई देगा और कॉल वापस आपके Vivo फोन पर आ जाएगी।
2. **Jio Business / Caller Tune (CRBT):** कॉल उठने से पहले रिंगबैक टोन में ग्राहक को संदेश सुनाने का सबसे सरल नेटवर्क-स्तरीय उपाय।
`,
  },
];
