import { useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { ANDROID_PROJECT_FILES, WELCOME_MESSAGE_HI } from './data/androidProjectFiles';
import { CAMERA_TEST_PROJECT_FILES } from './data/cameraTestProjectFiles';
import { addGradleWrapperToZip } from './utils/gradleWrapperBundle';
import { CameraTestView } from './components/CameraTestView';
import { FeasibilitySection } from './components/FeasibilitySection';
import { AudioStudioSection } from './components/AudioStudioSection';
import { CodeAndApkSection } from './components/CodeAndApkSection';

type ActiveProject = 'camera_test' | 'welcome_caller';

export default function App() {
  const [activeProject, setActiveProject] = useState<ActiveProject>('camera_test');
  const [attachedAudioBlob, setAttachedAudioBlob] = useState<Blob | null>(null);
  const [attachedAudioName, setAttachedAudioName] = useState<string>('');
  const [isZipping, setIsZipping] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState<string>('');

  const handleDownloadCameraTestZip = async () => {
    setIsZipping(true);
    setDownloadMessage('');
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('VivoCamTest');
      if (!rootFolder) throw new Error('ZIP फ़ोल्डर नहीं बन सका।');

      for (const file of CAMERA_TEST_PROJECT_FILES) {
        rootFolder.file(file.path, file.content);
      }

      await addGradleWrapperToZip(rootFolder, 'VivoCamTest');

      const blob = await zip.generateAsync({ type: 'blob', platform: 'UNIX' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'VivoCamTest-AndroidProject.zip';
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setDownloadMessage(
        'VivoCamTest-AndroidProject.zip डाउनलोड हो गई (gradlew, gradlew.bat, gradle-wrapper.jar, gradle-wrapper.properties व GitHub Actions सहित)।'
      );
    } catch {
      setDownloadMessage('ZIP बनाने में त्रुटि आई। कृपया दोबारा प्रयास करें।');
    } finally {
      setIsZipping(false);
    }
  };

  const handleDownloadWelcomeCallerZip = async () => {
    setIsZipping(true);
    setDownloadMessage('');
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('ZeeWelcomeCaller');
      if (!rootFolder) throw new Error('ZIP फोल्डर नहीं बन सका।');

      for (const file of ANDROID_PROJECT_FILES) {
        rootFolder.file(file.path, file.content);
      }

      await addGradleWrapperToZip(rootFolder, 'ZeeWelcomeCaller');

      if (attachedAudioBlob && attachedAudioName) {
        const buffer = await attachedAudioBlob.arrayBuffer();
        rootFolder.file(`app/src/main/assets/${attachedAudioName}`, buffer);
      }

      const blob = await zip.generateAsync({ type: 'blob', platform: 'UNIX' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ZeeWelcomeCaller-AndroidProject.zip';
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setDownloadMessage(
        attachedAudioName
          ? `ZeeWelcomeCaller-AndroidProject.zip डाउनलोड हो गई (Gradle 8.9 Wrapper व ${attachedAudioName} सहित)।`
          : 'ZeeWelcomeCaller-AndroidProject.zip डाउनलोड हो गई (gradlew, gradlew.bat, gradle-wrapper.jar, gradle-wrapper.properties व GitHub Actions सहित)।'
      );
    } catch {
      setDownloadMessage('ZIP बनाने में त्रुटि आई। कृपया दोबारा प्रयास करें।');
    } finally {
      setIsZipping(false);
    }
  };

  const handlePrimaryDownload = () =>
    activeProject === 'camera_test'
      ? handleDownloadCameraTestZip()
      : handleDownloadWelcomeCallerZip();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded"
          >
            {activeProject === 'camera_test' ? 'Vivo Cam Test' : 'Zee Welcome Caller'}
          </a>

          <nav
            aria-label="मुख्य नेविगेशन"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {activeProject === 'camera_test' ? (
              <>
                <a href="#top" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  परीक्षण सारांश
                </a>
                <a href="#cam-code" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  Camera2 कोड
                </a>
                <a href="#cam-test-steps" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  60s जाँच
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject('welcome_caller');
                    setDownloadMessage('');
                  }}
                  className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Welcome Caller
                </button>
              </>
            ) : (
              <>
                <a href="#feasibility" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  जाँच रिपोर्ट
                </a>
                <a href="#audio-studio" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  ऑडियो स्टूडियो
                </a>
                <a href="#code" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  कोड फ़ाइलें
                </a>
                <a href="#apk-guide" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  APK गाइड
                </a>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={handlePrimaryDownload}
            disabled={isZipping}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isZipping ? 'ZIP...' : 'Project ZIP'}</span>
          </button>
        </div>
      </header>

      <main id="top" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Workspace Project Switcher (kept below header per contract) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
            role="tablist"
            aria-label="Android प्रोजेक्ट चुनें"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeProject === 'camera_test'}
              onClick={() => {
                setActiveProject('camera_test');
                setDownloadMessage('');
              }}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                activeProject === 'camera_test'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vivo Cam Test (Camera2)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeProject === 'welcome_caller'}
              onClick={() => {
                setActiveProject('welcome_caller');
                setDownloadMessage('');
              }}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                activeProject === 'welcome_caller'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Zee Welcome Caller
            </button>
          </div>

          {downloadMessage && (
            <p className="text-xs sm:text-sm font-medium text-emerald-700" role="status">
              {downloadMessage}
            </p>
          )}
        </div>

        {activeProject === 'camera_test' ? (
          <CameraTestView
            onDownloadZip={handleDownloadCameraTestZip}
            isZipping={isZipping}
          />
        ) : (
          <div className="space-y-16">
            {/* Hero Overview */}
            <section className="space-y-6 pb-10 border-b border-slate-200">
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                <span>Vivo Y39 5G (Android 15 · Funtouch OS 15)</span>
                <span aria-hidden="true">·</span>
                <span>Jio VoLTE / 5G SIM</span>
                <span aria-hidden="true">·</span>
                <span>Kotlin + Jetpack Compose</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.2] max-w-3xl [text-wrap:balance]">
                Zee प्रिंटिंग सेंटर के लिए Android कॉल जाँच और पूरा Kotlin प्रोजेक्ट
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
                यह टूल आपके Vivo Y39 5G और Jio नंबर पर <strong>Auto Answer</strong> व <strong>Welcome Audio Injection</strong> की असली तकनीकी सीमा स्पष्ट करता है, बिना किसी नकली फीचर के पूरा Kotlin/Jetpack Compose Android प्रोजेक्ट (.zip) देता है, और आपके स्वागत संदेश का ऑडियो तैयार करने में मदद करता है।
              </p>

              <div className="bg-white border border-slate-200 rounded-xl p-5 max-w-3xl space-y-2">
                <div className="text-xs font-medium text-slate-500">
                  लक्षित Welcome Message
                </div>
                <p className="text-sm sm:text-base text-slate-900 font-medium leading-relaxed">
                  “{WELCOME_MESSAGE_HI}”
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadWelcomeCallerZip}
                  disabled={isZipping}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
                >
                  <Download className="w-4 h-4" />
                  {isZipping ? 'ZIP बन रही है...' : 'पूरा Android Project (.zip) डाउनलोड करें'}
                </button>
                <a
                  href="#feasibility"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  तकनीकी जाँच पढ़ें
                </a>
              </div>
            </section>

            <FeasibilitySection />

            <AudioStudioSection
              onAudioReady={(blob, fileName) => {
                setAttachedAudioBlob(blob);
                setAttachedAudioName(fileName);
              }}
            />

            <CodeAndApkSection
              onDownloadZip={handleDownloadWelcomeCallerZip}
              isZipping={isZipping}
              attachedAudioName={attachedAudioName}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span>
            {activeProject === 'camera_test'
              ? 'Vivo Cam Test · Camera2 Screen-Off परीक्षण'
              : 'Zee Welcome Caller · Zee प्रिंटिंग सेंटर'}
          </span>
          <span>Android 15 (API 35) · बिना Root / बिना नकली फ़ीचर</span>
        </div>
      </footer>
    </div>
  );
}
