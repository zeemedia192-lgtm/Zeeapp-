import { useEffect, useMemo, useState } from 'react';
import { Check, CheckSquare, Copy, Download, FileCode2, Square } from 'lucide-react';
import { ANDROID_PROJECT_FILES, type ProjectFile } from '../data/androidProjectFiles';

interface CodeAndApkSectionProps {
  onDownloadZip: () => Promise<void>;
  isZipping: boolean;
  attachedAudioName: string;
}

const CATEGORIES: Array<'सभी' | ProjectFile['category']> = [
  'सभी',
  'Kotlin Core',
  'Service & Audio',
  'Jetpack Compose UI',
  'Manifest & Resources',
  'Gradle & Config',
  'Documentation',
];

interface ChecklistStep {
  id: string;
  title: string;
  detail: string;
}

const APK_CHECKLIST: ChecklistStep[] = [
  {
    id: 'extract_open',
    title: 'Project ZIP Extract करें और Android Studio में खोलें',
    detail: 'Ladybug (2024.2+) या नवीनतम Android Studio में File → Open से ZeeWelcomeCaller फ़ोल्डर चुनें और JDK 17 के साथ Gradle Sync पूरा करें।',
  },
  {
    id: 'build_apk',
    title: 'Debug APK बनाएँ (Build APK)',
    detail: 'Android Studio में Build → Build Bundle(s) / APK(s) → Build APK(s) चुनें या टर्मिनल में ./gradlew assembleDebug चलाएँ। आउटपुट: app/build/outputs/apk/debug/app-debug.apk',
  },
  {
    id: 'vivo_usb',
    title: 'Vivo Y39 5G पर Developer Options व USB Debugging चालू करें',
    detail: 'Settings → About phone → Software information → Build number पर 7 बार टैप करें, फिर Developer options में USB debugging ON करें।',
  },
  {
    id: 'dialer_role',
    title: 'ऐप खोलकर Default Dialer (ROLE_DIALER) और Permissions दें',
    detail: 'Zee Welcome Caller को Default Phone App बनाएँ और Phone, Call Log, Microphone व Notification की अनुमति दें।',
  },
  {
    id: 'vivo_battery',
    title: 'Vivo Funtouch OS 15 बैकग्राउंड सेटिंग्स लॉक करें',
    detail: 'App Info → Battery → Background power consumption को Unrestricted करें और Autostart ON रखें ताकि फोन बंद/रीस्टार्ट होने के बाद भी सेवा तैयार रहे।',
  },
  {
    id: 'jio_test',
    title: 'असली Jio SIM कॉल पर 2-चरण Feasibility Test करें',
    detail: 'दूसरे फोन से कॉल करके जाँचें: (1) Auto Answer अपने आप कॉल रिसीव करता है, (2) Android OS प्रतिबंध के कारण सामान्य Uplink में MP3 ऑडियो ग्राहक तक नहीं पहुँचता।',
  },
];

export function CodeAndApkSection({
  onDownloadZip,
  isZipping,
  attachedAudioName,
}: CodeAndApkSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'सभी' | ProjectFile['category']>('सभी');
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/zeeprinting/welcomecaller/service/ZeeInCallService.kt'
  );
  const [copiedFile, setCopiedFile] = useState(false);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zee_apk_checklist');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('zee_apk_checklist', JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const filteredFiles = useMemo(() => {
    if (selectedCategory === 'सभी') return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  const activeFile = useMemo(
    () =>
      ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ||
      filteredFiles[0] ||
      ANDROID_PROJECT_FILES[0],
    [selectedPath, filteredFiles]
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedFile(true);
      window.setTimeout(() => setCopiedFile(false), 1800);
    } catch {
      // fallback not required
    }
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.label;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completedCount = checkedIds.length;

  return (
    <div className="space-y-16">
      {/* Code Explorer Section */}
      <section id="code" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              03. पूरा Native Android प्रोजेक्ट (Kotlin + Jetpack Compose)
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              सभी {ANDROID_PROJECT_FILES.length} असली प्रोजेक्ट फ़ाइलें (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">compileSdk 35</code>, <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">minSdk 26</code>, DataStore, InCallService, Material 3) तथा ZIP में Gradle 8.9 Wrapper (<code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradlew</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradlew.bat</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradle-wrapper.jar</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradle-wrapper.properties</code>) और GitHub Actions workflow।
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isZipping}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4" />
            {isZipping ? 'ZIP बन रही है...' : 'पूरा Project ZIP डाउनलोड करें'}
          </button>
        </div>

        {attachedAudioName && (
          <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5">
            आपकी चुनी हुई ऑडियो फ़ाइल <strong>{attachedAudioName}</strong> भी ZIP के <code className="font-mono">app/src/main/assets/{attachedAudioName}</code> में जोड़ दी जाएगी।
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                selectedCategory === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* File Tree + Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 max-h-[540px] overflow-y-auto divide-y divide-slate-100">
            {filteredFiles.map((file) => {
              const isSelected = activeFile.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C81] ${
                    isSelected ? 'bg-[#EFF6FF] text-[#0A2E4D]' : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-mono font-medium truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{file.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {file.summaryHi}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 flex flex-col bg-[#0F172A] text-slate-100 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900">
              <span className="font-mono text-xs text-slate-300 truncate max-w-[420px]">
                {activeFile.path}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedFile ? 'कॉपी हुआ' : 'कॉपी'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSingleFile}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  फ़ाइल
                </button>
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-slate-400 border-b border-slate-800/80">
              {activeFile.summaryHi}
            </div>
            <pre className="p-4 text-xs leading-relaxed font-mono overflow-auto max-h-[450px] code-scroll text-slate-200">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* APK Build & Vivo Y39 5G Verification Checklist */}
      <section id="apk-guide" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              04. APK बनाने और Vivo Y39 5G पर जाँच करने की विधि
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              क्योंकि यह वेब एनवायरनमेंट सीधे Android Gradle APK संकलित (compile) नहीं कर सकता, आप ZIP डाउनलोड करके नीचे दिए 6 चरणों में कुछ ही मिनटों में असली APK बना और अपने Jio SIM पर जाँच सकते हैं।
            </p>
          </div>
          <div className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
            प्रगति: {completedCount} / {APK_CHECKLIST.length} चरण पूरे
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {APK_CHECKLIST.map((step, index) => {
            const done = checkedIds.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleCheck(step.id)}
                className="w-full text-left p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C81]"
              >
                <span className="mt-0.5 text-[#0F4C81] shrink-0" aria-hidden="true">
                  {done ? (
                    <CheckSquare className="w-5 h-5 text-emerald-700" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </span>
                <div className="space-y-1 min-w-0">
                  <div
                    className={`text-sm sm:text-base font-semibold ${
                      done ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {index + 1}. {step.title}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Command line box */}
        <div className="bg-slate-900 text-slate-100 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-400">
              Command Line से APK Build (Android SDK व JDK 17 के साथ)
            </div>
            <pre className="font-mono text-sm text-slate-100 overflow-x-auto">
              cd ZeeWelcomeCaller && ./gradlew assembleDebug
            </pre>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText('cd ZeeWelcomeCaller && ./gradlew assembleDebug');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Copy className="w-3.5 h-3.5" />
            कमांड कॉपी करें
          </button>
        </div>
      </section>
    </div>
  );
}
