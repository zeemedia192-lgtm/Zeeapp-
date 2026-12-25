import type { ProjectFile } from './androidProjectFiles';

export const CAMERA_TEST_PROJECT_FILES: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    label: 'settings.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summaryHi: 'प्रोजेक्ट का नाम और रिपॉज़िटरी सेटिंग्स।',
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

rootProject.name = "VivoCamTest"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    label: 'build.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summaryHi: 'रूट Gradle प्लगइन घोषणा।',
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
    summaryHi: 'AndroidX व JVM मेमोरी सेटिंग्स।',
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
    summaryHi: 'न्यूनतम ज़रूरी लाइब्रेरी (Android 15 · API 35 संगत)।',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }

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
    summaryHi: 'छोटा परीक्षण ऐप मॉड्यूल: compileSdk 35, minSdk 26, Jetpack Compose।',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.zeeprinting.cameratest"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.zeeprinting.cameratest"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0-test"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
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
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.material3)
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    label: 'AndroidManifest.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'Camera, Microphone, Notification, WakeLock और Android 15 ForegroundService (camera|microphone)।',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_CAMERA" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <!-- Only needed for Android 9 (API 28) and below -->
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <uses-feature android:name="android.hardware.camera" android:required="true" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <application
        android:allowBackup="false"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.VivoCamTest">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Explicit, user-started Foreground Service for Camera2 recording test -->
        <service
            android:name=".CameraTestService"
            android:exported="false"
            android:foregroundServiceType="camera|microphone" />
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    label: 'strings.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'ऐप का नाम और नोटिफ़िकेशन चैनल टेक्स्ट।',
    content: `<resources>
    <string name="app_name">Vivo Cam Test</string>
    <string name="channel_name">कैमरा रिकॉर्डिंग परीक्षण</string>
    <string name="channel_desc">स्क्रीन लॉक के दौरान सक्रिय वीडियो रिकॉर्डिंग सूचना</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    label: 'themes.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summaryHi: 'साफ़ लाइट थीम।',
    content: `<resources>
    <style name="Theme.VivoCamTest" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/cameratest/TestStateHolder.kt',
    label: 'TestStateHolder.kt',
    category: 'Kotlin Core',
    language: 'kotlin',
    summaryHi: 'रिकॉर्डिंग अवधि, बैटरी खपत, फोन तापमान, Screen OFF/ON इवेंट और अंतिम निष्कर्ष रखने वाला StateHolder।',
    content: `package com.zeeprinting.cameratest

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class VideoQualityOption(val labelHi: String, val width: Int, val height: Int, val bitrate: Int) {
    HD_720P("720p (1280×720)", 1280, 720, 4_000_000),
    SD_480P("480p (640×480)", 640, 480, 1_800_000),
}

data class CameraTestState(
    val isRecording: Boolean = false,
    val isStarting: Boolean = false,
    val selectedQuality: VideoQualityOption = VideoQualityOption.HD_720P,
    val activeResolutionLabel: String = "",
    val recordAudio: Boolean = true,
    val durationSeconds: Long = 0L,
    val startBatteryPercent: Int? = null,
    val currentBatteryPercent: Int? = null,
    val startTempCelsius: Float? = null,
    val currentTempCelsius: Float? = null,
    val screenOffCount: Int = 0,
    val lastScreenOffDetected: Boolean = false,
    val interruptedWhileScreenOff: Boolean = false,
    val verdictHi: String = "अभी कोई परीक्षण नहीं हुआ। Start दबाएँ और फिर पावर बटन से स्क्रीन लॉक करके 20–30 सेकंड बाद खोलें।",
    val savedFileName: String = "",
    val savedFileLocation: String = "",
    val savedFileSizeMb: String = "",
    val statusNoteHi: String = "तैयार। रिकॉर्डिंग केवल आपके Start दबाने पर ही शुरू होगी।",
    val eventLogs: List<String> = emptyList(),
) {
    val batteryDrainPercent: Int?
        get() = if (startBatteryPercent != null && currentBatteryPercent != null) {
            (startBatteryPercent - currentBatteryPercent)
        } else null
}

object TestStateHolder {
    private val _state = MutableStateFlow(CameraTestState())
    val state: StateFlow<CameraTestState> = _state.asStateFlow()

    fun update(block: (CameraTestState) -> CameraTestState) {
        _state.value = block(_state.value)
    }

    fun addLog(message: String) {
        val stamp = java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.getDefault())
            .format(java.util.Date())
        _state.value = _state.value.copy(
            eventLogs = listOf("[$stamp] $message") + _state.value.eventLogs.take(24)
        )
    }

    fun resetLogs() {
        _state.value = _state.value.copy(
            eventLogs = emptyList(),
            screenOffCount = 0,
            lastScreenOffDetected = false,
            interruptedWhileScreenOff = false,
            verdictHi = "अभी कोई परीक्षण नहीं हुआ। Start दबाएँ और फिर स्क्रीन लॉक करें।"
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/cameratest/CameraTestService.kt',
    label: 'CameraTestService.kt',
    category: 'Service & Audio',
    language: 'kotlin',
    summaryHi: 'Camera2 API + MediaRecorder + Foreground Service (camera|microphone) + MediaStore सेफ सेव + Battery/Temp/Screen OFF लॉगर।',
    content: `package com.zeeprinting.cameratest

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.hardware.camera2.CameraCaptureSession
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraDevice
import android.hardware.camera2.CameraManager
import android.hardware.camera2.params.OutputConfiguration
import android.hardware.camera2.params.SessionConfiguration
import android.media.MediaRecorder
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.ParcelFileDescriptor
import android.os.PowerManager
import android.provider.MediaStore
import android.util.Size
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

/**
 * Visible, user-initiated Camera2 Foreground Service for testing whether
 * Vivo Y39 5G / Android 15 keeps a 720p recording alive while the screen is locked.
 *
 * NO stealth behavior:
 *  - Started only from MainActivity when user taps Start.
 *  - Always displays an ongoing notification with a Stop button.
 *  - Triggers standard Android 12+ green Camera/Mic privacy indicators.
 */
class CameraTestService : Service() {

    private var cameraThread: HandlerThread? = null
    private var cameraHandler: Handler? = null
    private val sessionExecutor = Executors.newSingleThreadExecutor()

    private var cameraDevice: CameraDevice? = null
    private var captureSession: CameraCaptureSession? = null
    private var mediaRecorder: MediaRecorder? = null
    private var wakeLock: PowerManager.WakeLock? = null

    private var outputUri: Uri? = null
    private var outputPfd: ParcelFileDescriptor? = null
    private var legacyOutputFile: File? = null
    private var currentFileName: String = ""

    private var recordingStartedAtMs: Long = 0L
    private var isScreenCurrentlyOff: Boolean = false
    private var isStopping: Boolean = false
    private var isAudioActive: Boolean = false

    private val timerHandler = Handler(android.os.Looper.getMainLooper())
    private val timerRunnable = object : Runnable {
        override fun run() {
            val state = TestStateHolder.state.value
            if (state.isRecording && recordingStartedAtMs > 0L) {
                val elapsedSec = (System.currentTimeMillis() - recordingStartedAtMs) / 1000L
                val (batt, temp) = readBatterySnapshot()
                TestStateHolder.update {
                    it.copy(
                        durationSeconds = elapsedSec,
                        currentBatteryPercent = batt,
                        currentTempCelsius = temp,
                    )
                }
                updateNotification("रिकॉर्डिंग चालू (\${formatDuration(elapsedSec)}) · रोकने के लिए Stop दबाएँ")
                timerHandler.postDelayed(this, 1000L)
            }
        }
    }

    private val systemReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                Intent.ACTION_SCREEN_OFF -> {
                    isScreenCurrentlyOff = true
                    TestStateHolder.update {
                        it.copy(
                            screenOffCount = it.screenOffCount + 1,
                            lastScreenOffDetected = true,
                        )
                    }
                    TestStateHolder.addLog("स्क्रीन लॉक / बंद हुई (ACTION_SCREEN_OFF)")
                }

                Intent.ACTION_SCREEN_ON -> {
                    val wasOff = isScreenCurrentlyOff
                    isScreenCurrentlyOff = false
                    if (wasOff) {
                        val stillRecording = TestStateHolder.state.value.isRecording
                        if (stillRecording) {
                            TestStateHolder.update {
                                it.copy(
                                    verdictHi = "सफल: स्क्रीन लॉक होने के बाद भी कैमरा रिकॉर्डिंग जारी रही!"
                                )
                            }
                            TestStateHolder.addLog("स्क्रीन ऑन हुई — रिकॉर्डिंग अभी भी जारी है (PASS)")
                        } else {
                            TestStateHolder.addLog("स्क्रीन ऑन हुई — रिकॉर्डिंग पहले ही रुक चुकी थी")
                        }
                    }
                }

                Intent.ACTION_BATTERY_CHANGED -> {
                    val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
                    val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
                    val tempTenths = intent.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1)
                    val pct = if (level >= 0 && scale > 0) (level * 100) / scale else null
                    val tempC = if (tempTenths >= 0) tempTenths / 10f else null
                    TestStateHolder.update {
                        it.copy(
                            currentBatteryPercent = pct ?: it.currentBatteryPercent,
                            currentTempCelsius = tempC ?: it.currentTempCelsius,
                        )
                    }
                }
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_SCREEN_OFF)
            addAction(Intent.ACTION_SCREEN_ON)
            addAction(Intent.ACTION_BATTERY_CHANGED)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(systemReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(systemReceiver, filter)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopRecordingAndSelf("यूज़र ने Stop बटन दबाया।")
            }

            ACTION_START -> {
                if (TestStateHolder.state.value.isRecording || TestStateHolder.state.value.isStarting) {
                    return START_NOT_STICKY
                }
                val qualityName = intent.getStringExtra(EXTRA_QUALITY) ?: VideoQualityOption.HD_720P.name
                val quality = runCatching { VideoQualityOption.valueOf(qualityName) }
                    .getOrDefault(VideoQualityOption.HD_720P)
                val wantAudio = intent.getBooleanExtra(EXTRA_RECORD_AUDIO, true)
                val hasMicPerm = ContextCompat.checkSelfPermission(
                    this,
                    Manifest.permission.RECORD_AUDIO
                ) == PackageManager.PERMISSION_GRANTED
                isAudioActive = wantAudio && hasMicPerm

                startForegroundWithNotification("कैमरा रिकॉर्डिंग शुरू हो रही है...")
                startCamera2Recording(quality)
            }
        }
        return START_NOT_STICKY
    }

    private fun startForegroundWithNotification(text: String) {
        val notification = buildNotification(text)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val fgsType = if (isAudioActive) {
                ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
            } else {
                ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA
            }
            startForeground(NOTIF_ID, notification, fgsType)
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA)
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    private fun startCamera2Recording(quality: VideoQualityOption) {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            TestStateHolder.update {
                it.copy(
                    isStarting = false,
                    isRecording = false,
                    statusNoteHi = "कैमरा अनुमति नहीं मिली।"
                )
            }
            stopSelf()
            return
        }

        isStopping = false
        TestStateHolder.resetLogs()
        val (startBatt, startTemp) = readBatterySnapshot()
        TestStateHolder.update {
            it.copy(
                isStarting = true,
                durationSeconds = 0L,
                startBatteryPercent = startBatt,
                currentBatteryPercent = startBatt,
                startTempCelsius = startTemp,
                currentTempCelsius = startTemp,
                statusNoteHi = "Camera2 खोला जा रहा है...",
            )
        }
        TestStateHolder.addLog("Start दबाया गया · लक्ष्य: \${quality.labelHi} · ऑडियो: \${if (isAudioActive) "ON" else "OFF"}")

        // Acquire partial wake lock so CPU continues encoding while screen is off (max 30 min safety cap)
        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "VivoCamTest::RecordingWakeLock").apply {
            acquire(30 * 60 * 1000L)
        }

        cameraThread = HandlerThread("Camera2TestThread").also { it.start() }
        cameraHandler = Handler(cameraThread!!.looper)

        val cameraManager = getSystemService(CameraManager::class.java)
        val backCameraId = findBackCameraId(cameraManager)
        if (backCameraId == null) {
            failAndStop("बैक कैमरा नहीं मिला।")
            return
        }

        val chars = cameraManager.getCameraCharacteristics(backCameraId)
        val sensorOrientation = chars.get(CameraCharacteristics.SENSOR_ORIENTATION) ?: 90
        val chosenSize = pickSupportedVideoSize(chars, quality)

        try {
            setupMediaRecorder(chosenSize, quality.bitrate, sensorOrientation)
        } catch (e: Exception) {
            failAndStop("MediaRecorder तैयार नहीं हो सका: \${e.localizedMessage}")
            return
        }

        try {
            cameraManager.openCamera(backCameraId, object : CameraDevice.StateCallback() {
                override fun onOpened(camera: CameraDevice) {
                    cameraDevice = camera
                    TestStateHolder.addLog("Camera2 खुल गया (\${chosenSize.width}×\${chosenSize.height})")
                    createRecordingSession(camera, chosenSize)
                }

                override fun onDisconnected(camera: CameraDevice) {
                    TestStateHolder.addLog("Camera2 डिस्कनेक्ट हुआ (onDisconnected)")
                    if (isScreenCurrentlyOff) {
                        TestStateHolder.update {
                            it.copy(
                                interruptedWhileScreenOff = true,
                                verdictHi = "रुक गया: स्क्रीन लॉक होने पर Android/Vivo ने कैमरा डिस्कनेक्ट कर दिया (onDisconnected)।"
                            )
                        }
                    }
                    camera.close()
                    cameraDevice = null
                    stopRecordingAndSelf("कैमरा सिस्टम द्वारा डिस्कनेक्ट किया गया।")
                }

                override fun onError(camera: CameraDevice, error: Int) {
                    TestStateHolder.addLog("Camera2 त्रुटि कोड: $error")
                    if (isScreenCurrentlyOff) {
                        TestStateHolder.update {
                            it.copy(
                                interruptedWhileScreenOff = true,
                                verdictHi = "रुक गया: स्क्रीन लॉक पर कैमरा त्रुटि मिली (Error $error)।"
                            )
                        }
                    }
                    camera.close()
                    cameraDevice = null
                    stopRecordingAndSelf("कैमरा त्रुटि के कारण रिकॉर्डिंग रोकी गई (Error $error)।")
                }
            }, cameraHandler)
        } catch (e: SecurityException) {
            failAndStop("कैमरा खोलने की अनुमति अस्वीकृत: \${e.localizedMessage}")
        } catch (e: Exception) {
            failAndStop("कैमरा खोलने में त्रुटि: \${e.localizedMessage}")
        }
    }

    private fun setupMediaRecorder(size: Size, bitrate: Int, orientationHint: Int) {
        val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        currentFileName = "vivo_test_\${size.height}p_$stamp.mp4"

        val recorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            MediaRecorder(this)
        } else {
            @Suppress("DEPRECATION")
            MediaRecorder()
        }

        if (isAudioActive) {
            recorder.setAudioSource(MediaRecorder.AudioSource.MIC)
        }
        recorder.setVideoSource(MediaRecorder.VideoSource.SURFACE)
        recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Video.Media.DISPLAY_NAME, currentFileName)
                put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                put(MediaStore.Video.Media.RELATIVE_PATH, "\${Environment.DIRECTORY_MOVIES}/VivoCamTest")
                put(MediaStore.Video.Media.IS_PENDING, 1)
            }
            val uri = contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("MediaStore एंट्री नहीं बन सकी।")
            outputUri = uri
            val pfd = contentResolver.openFileDescriptor(uri, "w")
                ?: throw IllegalStateException("फ़ाइल डिस्क्रिप्टर नहीं खुला।")
            outputPfd = pfd
            recorder.setOutputFile(pfd.fileDescriptor)
        } else {
            val dir = File(
                getExternalFilesDir(Environment.DIRECTORY_MOVIES),
                "VivoCamTest"
            ).apply { mkdirs() }
            val file = File(dir, currentFileName)
            legacyOutputFile = file
            recorder.setOutputFile(file.absolutePath)
        }

        recorder.setVideoEncodingBitRate(bitrate)
        recorder.setVideoFrameRate(30)
        recorder.setVideoSize(size.width, size.height)
        recorder.setVideoEncoder(MediaRecorder.VideoEncoder.H264)
        if (isAudioActive) {
            recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            recorder.setAudioEncodingBitRate(96_000)
            recorder.setAudioSamplingRate(44_100)
        }
        recorder.setOrientationHint(orientationHint)
        recorder.prepare()
        mediaRecorder = recorder
    }

    private fun createRecordingSession(camera: CameraDevice, chosenSize: Size) {
        val recorder = mediaRecorder ?: return
        val recorderSurface = recorder.surface

        val sessionCallback = object : CameraCaptureSession.StateCallback() {
            override fun onConfigured(session: CameraCaptureSession) {
                captureSession = session
                try {
                    val requestBuilder = camera.createCaptureRequest(CameraDevice.TEMPLATE_RECORD).apply {
                        addTarget(recorderSurface)
                    }
                    session.setRepeatingRequest(requestBuilder.build(), null, cameraHandler)
                    recorder.start()

                    recordingStartedAtMs = System.currentTimeMillis()
                    TestStateHolder.update {
                        it.copy(
                            isStarting = false,
                            isRecording = true,
                            activeResolutionLabel = "\${chosenSize.width}×\${chosenSize.height}",
                            statusNoteHi = "रिकॉर्डिंग चालू है! अब पावर बटन से स्क्रीन लॉक करके जाँच करें।"
                        )
                    }
                    TestStateHolder.addLog("वीडियो रिकॉर्डिंग शुरू हुई")
                    timerHandler.post(timerRunnable)
                } catch (e: Exception) {
                    failAndStop("रिकॉर्डिंग सत्र शुरू नहीं हो सका: \${e.localizedMessage}")
                }
            }

            override fun onConfigureFailed(session: CameraCaptureSession) {
                failAndStop("Camera2 सत्र कॉन्फ़िगर विफल रहा।")
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val config = SessionConfiguration(
                SessionConfiguration.SESSION_REGULAR,
                listOf(OutputConfiguration(recorderSurface)),
                sessionExecutor,
                sessionCallback
            )
            camera.createCaptureSession(config)
        } else {
            @Suppress("DEPRECATION")
            camera.createCaptureSession(listOf(recorderSurface), sessionCallback, cameraHandler)
        }
    }

    private fun stopRecordingAndSelf(reasonHi: String) {
        if (isStopping) return
        isStopping = true
        timerHandler.removeCallbacks(timerRunnable)

        var saveSucceeded = false
        try {
            captureSession?.stopRepeating()
            captureSession?.abortCaptures()
        } catch (_: Exception) {
        }
        try {
            captureSession?.close()
        } catch (_: Exception) {
        }
        captureSession = null

        mediaRecorder?.let { rec ->
            try {
                rec.stop()
                saveSucceeded = true
            } catch (e: RuntimeException) {
                TestStateHolder.addLog("वीडियो बंद करने में त्रुटि (शायद बहुत छोटी क्लिप): \${e.localizedMessage}")
            } finally {
                rec.reset()
                rec.release()
            }
        }
        mediaRecorder = null

        try {
            cameraDevice?.close()
        } catch (_: Exception) {
        }
        cameraDevice = null

        // Safely finalize or clean up MediaStore entry
        var sizeMbText = ""
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            outputPfd?.let {
                try {
                    it.close()
                } catch (_: Exception) {
                }
            }
            outputPfd = null

            outputUri?.let { uri ->
                if (saveSucceeded) {
                    val values = ContentValues().apply {
                        put(MediaStore.Video.Media.IS_PENDING, 0)
                    }
                    contentResolver.update(uri, values, null, null)
                    sizeMbText = queryUriSizeMb(uri)
                } else {
                    contentResolver.delete(uri, null, null)
                }
            }
        } else {
            legacyOutputFile?.let { file ->
                if (saveSucceeded && file.exists()) {
                    sizeMbText = String.format(Locale.US, "%.2f MB", file.length() / (1024.0 * 1024.0))
                } else if (file.exists()) {
                    file.delete()
                }
            }
        }

        val (endBatt, endTemp) = readBatterySnapshot()
        TestStateHolder.update {
            it.copy(
                isRecording = false,
                isStarting = false,
                currentBatteryPercent = endBatt,
                currentTempCelsius = endTemp,
                savedFileName = if (saveSucceeded) currentFileName else "",
                savedFileLocation = if (saveSucceeded) "Movies/VivoCamTest/$currentFileName" else "",
                savedFileSizeMb = sizeMbText,
                statusNoteHi = if (saveSucceeded) {
                    "$reasonHi वीडियो सुरक्षित सेव हुआ।"
                } else {
                    "$reasonHi वीडियो सेव नहीं हो सका।"
                }
            )
        }
        TestStateHolder.addLog(
            if (saveSucceeded) "रिकॉर्डिंग सेव हुई: $currentFileName ($sizeMbText)"
            else "रिकॉर्डिंग बंद हुई (कोई वैध फ़ाइल नहीं बनी)"
        )

        releaseWakeLockAndThread()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun failAndStop(message: String) {
        TestStateHolder.addLog("त्रुटि: $message")
        TestStateHolder.update {
            it.copy(statusNoteHi = message)
        }
        stopRecordingAndSelf(message)
    }

    private fun releaseWakeLockAndThread() {
        wakeLock?.let {
            if (it.isHeld) it.release()
        }
        wakeLock = null

        cameraThread?.quitSafely()
        cameraThread = null
        cameraHandler = null
    }

    private fun findBackCameraId(manager: CameraManager): String? {
        for (id in manager.cameraIdList) {
            val chars = manager.getCameraCharacteristics(id)
            if (chars.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK) {
                return id
            }
        }
        return manager.cameraIdList.firstOrNull()
    }

    private fun pickSupportedVideoSize(chars: CameraCharacteristics, target: VideoQualityOption): Size {
        val map = chars.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP)
        val sizes = map?.getOutputSizes(MediaRecorder::class.java)?.toList().orEmpty()
        val exact = sizes.firstOrNull { it.width == target.width && it.height == target.height }
        if (exact != null) return exact
        // Fallback to closest size <= target height
        val smaller = sizes.filter { it.height <= target.height }.maxByOrNull { it.width * it.height }
        return smaller ?: Size(1280, 720)
    }

    private fun readBatterySnapshot(): Pair<Int?, Float?> {
        val battIntent = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = battIntent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = battIntent?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
        val tempTenths = battIntent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1) ?: -1
        val pct = if (level >= 0 && scale > 0) (level * 100) / scale else null
        val tempC = if (tempTenths >= 0) tempTenths / 10f else null
        return pct to tempC
    }

    private fun queryUriSizeMb(uri: Uri): String {
        return try {
            contentResolver.query(uri, arrayOf(MediaStore.Video.Media.SIZE), null, null, null)?.use { c ->
                if (c.moveToFirst()) {
                    val bytes = c.getLong(0)
                    String.format(Locale.US, "%.2f MB", bytes / (1024.0 * 1024.0))
                } else ""
            } ?: ""
        } catch (_: Exception) {
            ""
        }
    }

    private fun formatDuration(sec: Long): String {
        val m = sec / 60
        val s = sec % 60
        return String.format(Locale.US, "%02d:%02d", m, s)
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.channel_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.channel_desc)
            }
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val stopIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, CameraTestService::class.java).apply { action = ACTION_STOP },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.presence_video_online)
            .setContentTitle("Vivo Cam Test — रिकॉर्डिंग सक्रिय")
            .setContentText(text)
            .setOngoing(true)
            .setContentIntent(openAppIntent)
            .addAction(android.R.drawable.ic_media_pause, "Stop रिकॉर्डिंग", stopIntent)
            .build()
    }

    private fun updateNotification(text: String) {
        val nm = getSystemService(NotificationManager::class.java)
        nm?.notify(NOTIF_ID, buildNotification(text))
    }

    override fun onDestroy() {
        super.onDestroy()
        timerHandler.removeCallbacks(timerRunnable)
        try {
            unregisterReceiver(systemReceiver)
        } catch (_: Exception) {
        }
        releaseWakeLockAndThread()
        sessionExecutor.shutdownNow()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        const val ACTION_START = "com.zeeprinting.cameratest.ACTION_START"
        const val ACTION_STOP = "com.zeeprinting.cameratest.ACTION_STOP"
        const val EXTRA_QUALITY = "extra_quality"
        const val EXTRA_RECORD_AUDIO = "extra_record_audio"
        private const val CHANNEL_ID = "vivo_cam_test_channel"
        private const val NOTIF_ID = 2001
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/zeeprinting/cameratest/MainActivity.kt',
    label: 'MainActivity.kt',
    category: 'Jetpack Compose UI',
    language: 'kotlin',
    summaryHi: 'सरल हिंदी Compose UI: Start/Stop (हमेशा उपलब्ध), 720p विकल्प, अवधि, बैटरी खपत, तापमान और Screen-Lock लॉग।',
    content: `package com.zeeprinting.cameratest

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import java.util.Locale

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = Color(0xFF0F4C81),
                    surface = Color.White,
                    background = Color(0xFFF8FAFC),
                    onSurface = Color(0xFF0F172A),
                )
            ) {
                val state by TestStateHolder.state.collectAsState()
                var hasCameraPerm by remember { mutableStateOf(checkPerm(Manifest.permission.CAMERA)) }
                var hasAudioPerm by remember { mutableStateOf(checkPerm(Manifest.permission.RECORD_AUDIO)) }

                val permissionLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestMultiplePermissions()
                ) {
                    hasCameraPerm = checkPerm(Manifest.permission.CAMERA)
                    hasAudioPerm = checkPerm(Manifest.permission.RECORD_AUDIO)
                }

                fun requestNeededPermissions() {
                    val req = mutableListOf(
                        Manifest.permission.CAMERA,
                        Manifest.permission.RECORD_AUDIO
                    )
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        req.add(Manifest.permission.POST_NOTIFICATIONS)
                    }
                    permissionLauncher.launch(req.toTypedArray())
                }

                fun startRecordingService() {
                    if (!checkPerm(Manifest.permission.CAMERA)) {
                        requestNeededPermissions()
                        return
                    }
                    val intent = Intent(this, CameraTestService::class.java).apply {
                        action = CameraTestService.ACTION_START
                        putExtra(CameraTestService.EXTRA_QUALITY, state.selectedQuality.name)
                        putExtra(CameraTestService.EXTRA_RECORD_AUDIO, state.recordAudio)
                    }
                    ContextCompat.startForegroundService(this, intent)
                }

                fun stopRecordingService() {
                    val intent = Intent(this, CameraTestService::class.java).apply {
                        action = CameraTestService.ACTION_STOP
                    }
                    startService(intent)
                }

                Scaffold(containerColor = Color(0xFFF8FAFC)) { padding ->
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(padding)
                            .verticalScroll(rememberScrollState())
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        // Header
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = "Vivo Cam Test",
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "Camera2 API · Android 15 · Screen-Off रिकॉर्डिंग परीक्षण",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF475569)
                            )
                        }

                        // Transparency notice
                        InfoCard(borderColor = Color(0xFFBFDBFE), bgColor = Color(0xFFEFF6FF)) {
                            Text(
                                text = "स्पष्ट व पारदर्शी परीक्षण",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF0A2E4D)
                            )
                            Text(
                                text = "रिकॉर्डिंग केवल आपके Start दबाने पर शुरू होगी। चालू रहने पर स्पष्ट Notification और हरा कैमरा इंडिकेटर दिखेगा। कोई छिपी रिकॉर्डिंग नहीं है।",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF1E3A8A)
                            )
                        }

                        // Always-visible Start / Stop Controls
                        InfoCard {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Button(
                                    onClick = { startRecordingService() },
                                    enabled = !state.isRecording && !state.isStarting,
                                    modifier = Modifier.weight(1f).height(50.dp)
                                ) {
                                    Text(if (state.isStarting) "शुरू..." else "Start रिकॉर्डिंग")
                                }
                                Button(
                                    onClick = { stopRecordingService() },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C)),
                                    modifier = Modifier.weight(1f).height(50.dp)
                                ) {
                                    Text("Stop रिकॉर्डिंग")
                                }
                            }
                            Text(
                                text = state.statusNoteHi,
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF334155)
                            )
                            if (!hasCameraPerm) {
                                OutlinedButton(onClick = { requestNeededPermissions() }) {
                                    Text("Camera / Mic / Notification अनुमति दें")
                                }
                            }
                        }

                        // Metrics: Duration, Battery, Temperature
                        InfoCard {
                            Text(
                                text = "लाइव माप (अवधि · बैटरी · तापमान)",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                MetricItem("अवधि", formatTime(state.durationSeconds))
                                MetricItem(
                                    "बैटरी खपत",
                                    state.batteryDrainPercent?.let { "\${it}% (\${state.currentBatteryPercent}%)" }
                                        ?: (state.currentBatteryPercent?.let { "\${it}%" } ?: "—")
                                )
                                MetricItem(
                                    "तापमान",
                                    state.currentTempCelsius?.let { String.format(Locale.US, "%.1f °C", it) } ?: "—"
                                )
                            }
                            if (state.startTempCelsius != null && state.currentTempCelsius != null) {
                                Text(
                                    text = String.format(
                                        Locale.US,
                                        "शुरू: %.1f °C → अभी: %.1f °C · शुरू बैटरी: %d%%",
                                        state.startTempCelsius,
                                        state.currentTempCelsius,
                                        state.startBatteryPercent ?: 0
                                    ),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFF64748B)
                                )
                            }
                        }

                        // Resolution & Audio Option
                        InfoCard {
                            Text(
                                text = "वीडियो गुणवत्ता (रिकॉर्डिंग से पहले चुनें)",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold
                            )
                            VideoQualityOption.entries.forEach { option ->
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    RadioButton(
                                        selected = state.selectedQuality == option,
                                        enabled = !state.isRecording,
                                        onClick = {
                                            TestStateHolder.update { it.copy(selectedQuality = option) }
                                        }
                                    )
                                    Text(option.labelHi, style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                            HorizontalDivider(color = Color(0xFFE2E8F0))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = if (hasAudioPerm) "माइक्रोफ़ोन ऑडियो साथ में रिकॉर्ड करें"
                                    else "ऑडियो रिकॉर्ड (अनुमति आवश्यक)",
                                    style = MaterialTheme.typography.bodyMedium
                                )
                                Switch(
                                    checked = state.recordAudio,
                                    enabled = !state.isRecording,
                                    onCheckedChange = { checked ->
                                        TestStateHolder.update { it.copy(recordAudio = checked) }
                                    }
                                )
                            }
                        }

                        // Screen Lock Verdict
                        InfoCard(
                            borderColor = when {
                                state.interruptedWhileScreenOff -> Color(0xFFFECACA)
                                state.verdictHi.startsWith("सफल") -> Color(0xFFBBF7D0)
                                else -> Color(0xFFE2E8F0)
                            },
                            bgColor = when {
                                state.interruptedWhileScreenOff -> Color(0xFFFEF2F2)
                                state.verdictHi.startsWith("सफल") -> Color(0xFFF0FDF4)
                                else -> Color.White
                            }
                        ) {
                            Text(
                                text = "स्क्रीन लॉक परीक्षण परिणाम",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                text = state.verdictHi,
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = "स्क्रीन लॉक संख्या: \${state.screenOffCount}",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF475569)
                            )
                        }

                        // Saved Video Info
                        if (state.savedFileName.isNotBlank()) {
                            InfoCard {
                                Text(
                                    text = "आखिरी सेव हुआ वीडियो",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold
                                )
                                Text(
                                    text = "\${state.savedFileLocation} (\${state.savedFileSizeMb})",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFF15803D)
                                )
                            }
                        }

                        // Event Logs
                        if (state.eventLogs.isNotEmpty()) {
                            InfoCard {
                                Text(
                                    text = "परीक्षण लॉग",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold
                                )
                                state.eventLogs.forEach { line ->
                                    Text(
                                        text = line,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFF334155)
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))
                    }
                }
            }
        }
    }

    private fun checkPerm(permission: String): Boolean {
        return ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED
    }
}

@Composable
private fun InfoCard(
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
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            content()
        }
    }
}

@Composable
private fun MetricItem(label: String, value: String) {
    Column(horizontalAlignment = Alignment.Start) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = Color(0xFF64748B))
        Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
    }
}

private fun formatTime(sec: Long): String {
    val m = sec / 60
    val s = sec % 60
    return String.format(Locale.US, "%02d:%02d", m, s)
}
`,
  },
  {
    path: 'README_TEST_HI.md',
    label: 'README_TEST_HI.md',
    category: 'Documentation',
    language: 'markdown',
    summaryHi: 'Vivo Y39 5G पर Screen-Off कैमरा परीक्षण करने की सरल हिंदी विधि।',
    content: `# Vivo Cam Test — Android 15 Screen-Off रिकॉर्डिंग परीक्षण

## यह छोटा ऐप क्या जाँचता है?
क्या आपके **Vivo Y39 5G (Android 15 · Funtouch OS 15)** पर यूज़र द्वारा Start बटन दबाकर शुरू की गई **720p Camera2 वीडियो रिकॉर्डिंग**, पावर बटन से स्क्रीन लॉक करने के बाद भी जारी रहती है या सिस्टम द्वारा काट दी जाती है।

## APK कैसे बनाएँ?
1. \`VivoCamTest-AndroidProject.zip\` को Extract करें।
2. **Android Studio (Ladybug 2024.2+)** में **File → Open** से \`VivoCamTest\` फ़ोल्डर खोलें।
3. Gradle Sync पूरा होने दें।
4. **Build → Build Bundle(s) / APK(s) → Build APK(s)** (या टर्मिनल में \`./gradlew assembleDebug\`)।
5. आउटपुट APK: \`app/build/outputs/apk/debug/app-debug.apk\`

## 60-सेकंड Vivo Y39 5G परीक्षण प्रक्रिया
1. ऐप खोलें और **Camera, Microphone व Notification** की अनुमति दें।
2. गुणवत्ता में **720p (1280×720)** चुनें।
3. **Start रिकॉर्डिंग** दबाएँ (ऊपर Notification और हरा Camera इंडिकेटर दिखना चाहिए)।
4. अब **Power Button** दबाकर स्क्रीन लॉक करें और 30 सेकंड इंतज़ार करें।
5. स्क्रीन अनलॉक करके ऐप देखें:
   - यदि लॉग में **PASS / रिकॉर्डिंग जारी रही** दिखे तो Vivo Y39 5G ने सेशन चालू रखा।
   - यदि **onDisconnected / Error** दिखे तो Android/Funtouch OS ने स्क्रीन लॉक पर कैमरा बंद कर दिया।
6. **Stop रिकॉर्डिंग** दबाएँ (ऐप या Notification से) और **Gallery → Movies/VivoCamTest** में सेव वीडियो की लंबाई जाँचें।
7. यदि पहली जाँच में बंद हो जाए तो **App Info → Battery → Background power consumption → Unrestricted** करके दोबारा जाँचें।
`,
  },
];
