# Zee Welcome Caller — APK बनाने और Vivo Y39 5G पर टेस्ट करने की गाइड

## 1. महत्वपूर्ण तकनीकी सच्चाई (Feasibility Summary)
- **डिवाइस:** Vivo Y39 5G (Android 15 · Funtouch OS 15 · Qualcomm Snapdragon 4 Gen 2)
- **सिम:** Jio VoLTE / 5G
- **Auto Answer (`InCallService` + `ROLE_DIALER`):** ✅ **संभव है।**
- **Incoming Call Status, Settings Persistence (DataStore), Recording/MP3 Picker:** ✅ **संभव है।**
- **Jio SIM कॉल के Uplink में ग्राहक को सीधे MP3/WAV Welcome Message सुनाना:** ❌ **आधिकारिक Android APIs से संभव नहीं है।** Android Audio HAL और Qualcomm DSP सुरक्षा के कारण सामान्य ऐप कॉल ऑडियो पाथ में अपना ऑडियो इंजेक्ट नहीं कर सकते।

## 2. APK कैसे बनाएँ (तरीका 1: Android Studio)
1. डाउनलोड की गई `ZeeWelcomeCaller-AndroidProject.zip` को Extract करें।
2. **Android Studio (Ladybug 2024.2+ या नया)** खोलें।
3. **File → Open** पर क्लिक करें और Extract किया गया `ZeeWelcomeCaller` फ़ोल्डर चुनें।
4. Gradle Sync पूरा होने दें (इंटरनेट चालू रखें और JDK 17 सुनिश्चित करें)।
5. ऊपर मेनू में जाएँ: **Build → Build Bundle(s) / APK(s) → Build APK(s)**।
6. बनने के बाद APK यहाँ मिलेगी:
   `app/build/outputs/apk/debug/app-debug.apk`

## 3. APK कैसे बनाएँ (तरीका 2: Command Line)
```bash
cd ZeeWelcomeCaller
./gradlew assembleDebug
```
(Windows में: `gradlew.bat assembleDebug` — यदि `gradlew` फ़ाइल नहीं है तो Android Studio में एक बार ओपन करने पर अपने आप बन जाती है।)

## 4. Vivo Y39 5G पर इंस्टॉल व टेस्ट कैसे करें
1. **Settings → About phone → Software information → Build number** पर 7 बार टैप करके Developer options चालू करें।
2. **Settings → System → Developer options → USB debugging** ON करें।
3. फोन को USB से जोड़ें या `app-debug.apk` को फोन में कॉपी करके इंस्टॉल करें।
4. ऐप खोलें और:
   - **"Default Dialer बनाएँ"** दबाकर **Zee Welcome Caller** चुनें।
   - **"अनुमतियाँ दें"** दबाकर Phone, Call Log, Microphone और Notification की अनुमति दें।
   - **App Info → Battery → Background power consumption → Unrestricted** और **Autostart ON** करें।
5. दूसरे फोन से अपने Jio नंबर पर कॉल करके जाँचें:
   - **जाँच A (Auto Answer):** चुने गए समय (0–5 सेकंड) के बाद कॉल अपने आप रिसीव होगी।
   - **जाँच B (Audio Limitation Proof):** बिना स्पीकर टेस्ट के ग्राहक को रिकॉर्डेड ऑडियो बिल्कुल नहीं सुनाई देगा; यदि आप वैकल्पिक स्पीकर टेस्ट ON भी करते हैं, तो आवाज सिर्फ़ फोन के स्पीकर से निकलेगी और इको/कैंसिलेशन के कारण ग्राहक तक साफ नहीं पहुँचेगी।

## 5. असली ग्राहक को साफ़ Welcome Message सुनाने का सही समाधान
1. **Cloud IVR (Exotel / MyOperator / Knowlarity / Tata Tele):** Jio नंबर पर कॉल फ़ॉरवर्डिंग (`*21*<virtual-number>#`) लगाएँ — ग्राहक को 100% HD Welcome Message सुनाई देगा और कॉल वापस आपके Vivo फोन पर आ जाएगी।
2. **Jio Business / Caller Tune (CRBT):** कॉल उठने से पहले रिंगबैक टोन में ग्राहक को संदेश सुनाने का सबसे सरल नेटवर्क-स्तरीय उपाय।
