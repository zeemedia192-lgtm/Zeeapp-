import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  Download,
  FileCode2,
  Square,
} from 'lucide-react';
import { CAMERA_TEST_PROJECT_FILES } from '../data/cameraTestProjectFiles';

interface CameraTestViewProps {
  onDownloadZip: () => Promise<void>;
  isZipping: boolean;
}

interface TestStep {
  id: string;
  title: string;
  detail: string;
}

const TEST_STEPS: TestStep[] = [
  {
    id: 'build_install',
    title: 'ZIP Extract करें और Android Studio से APK बनाएँ',
    detail: 'VivoCamTest फ़ोल्डर को Android Studio (Ladybug 2024.2+) में खोलें, Gradle Sync होने दें और Build → Build APK(s) चलाएँ।',
  },
  {
    id: 'grant_perms',
    title: 'ऐप खोलकर Camera, Microphone और Notification अनुमति दें',
    detail: 'स्क्रीन ON होने पर ही Start बटन दबाएँ। Android 14/15 में बैकग्राउंड से कैमरा सेवा शुरू करना अवरुद्ध है।',
  },
  {
    id: 'pick_720p',
    title: '720p (1280×720) चुनकर Start रिकॉर्डिंग दबाएँ',
    detail: 'पुष्टि करें कि ऊपर Notification बार में "Stop रिकॉर्डिंग" बटन और हरा Camera Privacy Indicator दिख रहा है।',
  },
  {
    id: 'lock_screen',
    title: 'Power Button से स्क्रीन लॉक करें (30 सेकंड इंतज़ार)',
    detail: 'अब स्क्रीन अनलॉक करके ऐप में "स्क्रीन लॉक परीक्षण परिणाम" और "परीक्षण लॉग" देखें (PASS या onDisconnected)।',
  },
  {
    id: 'stop_verify',
    title: 'Stop दबाएँ और सेव वीडियो, बैटरी व तापमान जाँचें',
    detail: 'Gallery → Movies/VivoCamTest में जाकर जाँचें कि MP4 वीडियो पूरा प्ले होता है और अवधि स्क्रीन-लॉक समय से मेल खाती है।',
  },
];

const RULES_STATUS = [
  { rule: 'रिकॉर्डिंग केवल यूज़र के Start बटन पर शुरू', note: 'MainActivity से स्पष्ट user tap; कोई auto-start या boot trigger नहीं' },
  { rule: 'सक्रिय रिकॉर्डिंग पर स्पष्ट Notification', note: 'Ongoing notification + लॉक स्क्रीन पर भी Stop बटन उपलब्ध' },
  { rule: 'Camera2 API + Foreground Service', note: 'camera | microphone typed FGS + SessionConfiguration + WAKE_LOCK' },
  { rule: '720p वीडियो रिकॉर्डिंग विकल्प', note: '1280×720 @ 30fps (4 Mbps H.264) + 480p तुलनात्मक विकल्प' },
  { rule: 'स्क्रीन लॉक व्यवहार की जाँच', note: 'ACTION_SCREEN_OFF / ON और CameraDevice.onDisconnected() लॉगर' },
  { rule: 'सुरक्षित वीडियो सेव', note: 'Android 10–15 MediaStore (IS_PENDING=1 → 0) Movies/VivoCamTest/' },
  { rule: 'अवधि, बैटरी खपत और तापमान', note: 'ACTION_BATTERY_CHANGED से शुरू व लाइव % और °C का सटीक अंतर' },
  { rule: 'Stop बटन हमेशा उपलब्ध', note: 'ऐप स्क्रीन पर बड़ा लाल Stop बटन + Notification के अंदर Stop एक्शन' },
  { rule: 'कोई छिपी रिकॉर्डिंग सुविधा नहीं', note: 'कोई stealth mode, invisible overlay या privacy bypass नहीं' },
];

export function CameraTestView({ onDownloadZip, isZipping }: CameraTestViewProps) {
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/zeeprinting/cameratest/CameraTestService.kt'
  );
  const [copied, setCopied] = useState(false);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('vivo_cam_test_steps');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vivo_cam_test_steps', JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const activeFile = useMemo(
    () =>
      CAMERA_TEST_PROJECT_FILES.find((f) => f.path === selectedPath) ||
      CAMERA_TEST_PROJECT_FILES[0],
    [selectedPath]
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.label;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleStep = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-14">
      {/* Compact Hero */}
      <section className="space-y-5 pb-10 border-b border-slate-200">
        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
          <span>Vivo Y39 5G (Android 15 · Funtouch OS 15)</span>
          <span aria-hidden="true">·</span>
          <span>Camera2 API + Foreground Service</span>
          <span aria-hidden="true">·</span>
          <span>{CAMERA_TEST_PROJECT_FILES.length} फ़ाइलें (छोटा परीक्षण प्रोजेक्ट)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2] max-w-3xl [text-wrap:balance]">
          Camera Recording Test App (Screen-Off जाँच)
        </h1>

        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          यह एक छोटा, साफ़ और पारदर्शी Android 15 परीक्षण प्रोजेक्ट (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">VivoCamTest</code>) है। इसका एक ही उद्देश्य है: आपके Vivo Y39 5G पर जाँचना कि यूज़र द्वारा <strong>Start</strong> दबाने के बाद शुरू की गई <strong>720p वीडियो रिकॉर्डिंग</strong> स्क्रीन लॉक करने पर जारी रहती है या रुक जाती है।
        </p>

        {/* Honest Expectation Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-200 rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-slate-200 max-w-4xl">
          <div className="p-5 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              कोड व आर्किटेक्चर सत्यापित
            </span>
            <p className="text-sm text-slate-700 leading-relaxed">
              Camera2, <code className="font-mono text-xs">foregroundServiceType="camera|microphone"</code>, MediaStore सुरक्षित सेव, Notification Stop बटन, बैटरी % और तापमान (°C) मापन।
            </p>
          </div>
          <div className="p-5 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <AlertTriangle className="w-3.5 h-3.5" />
              डिवाइस परीक्षण के बिना अनिश्चित
            </span>
            <p className="text-sm text-slate-700 leading-relaxed">
              कई Android 15 / OEM फोन स्क्रीन लॉक होते ही कैमरा सेशन काट (<code className="font-mono text-xs">onDisconnected</code>) देते हैं। असली जवाब Vivo Y39 5G पर 30-सेकंड रन करके ही पक्का होगा।
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isZipping}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4" />
            {isZipping ? 'ZIP बन रही है...' : 'VivoCamTest Project (.zip) डाउनलोड करें'}
          </button>
          <a
            href="#cam-code"
            className="inline-flex items-center px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            कोड देखें
          </a>
        </div>
      </section>

      {/* 9 Rules Checklist */}
      <section className="space-y-5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          01. लागू किए गए सभी 9 नियम
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6 w-[40%]">नियम</th>
                  <th className="py-3 px-6">कार्यान्वयन</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {RULES_STATUS.map((item, idx) => (
                  <tr key={item.rule} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-6 font-medium text-slate-900 tabular-nums">
                      {idx + 1}. {item.rule}
                    </td>
                    <td className="py-3 px-6 text-slate-600">{item.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Compact Source Explorer */}
      <section id="cam-code" className="scroll-mt-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              02. पूरा Kotlin / Camera2 सोर्स कोड ({CAMERA_TEST_PROJECT_FILES.length} फ़ाइलें)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              छोटा, सीधा और बिना अनावश्यक लाइब्रेरी के — ZIP में <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradlew</code> (0755), <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradlew.bat</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradle-wrapper.jar</code>, <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">gradle-wrapper.properties</code> (Gradle 8.9) और GitHub Actions workflow शामिल हैं।
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isZipping}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            {isZipping ? 'ZIP...' : 'ZIP डाउनलोड'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 max-h-[540px] overflow-y-auto divide-y divide-slate-100">
            {CAMERA_TEST_PROJECT_FILES.map((file) => {
              const isSelected = file.path === activeFile.path;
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
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'कॉपी हुआ' : 'कॉपी'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSingle}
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

      {/* Vivo Y39 5G 60-Second Test Checklist */}
      <section id="cam-test-steps" className="scroll-mt-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            03. Vivo Y39 5G पर 60-सेकंड परीक्षण चरण
          </h2>
          <span className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
            प्रगति: {checkedIds.length} / {TEST_STEPS.length} चरण पूरे
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {TEST_STEPS.map((step, i) => {
            const done = checkedIds.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                className="w-full text-left p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C81]"
              >
                <span className="mt-0.5 shrink-0" aria-hidden="true">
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
                    {i + 1}. {step.title}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-slate-900 text-slate-100 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-400">
              Command Line से APK Build (JDK 17 + Android SDK)
            </div>
            <pre className="font-mono text-sm text-slate-100 overflow-x-auto">
              cd VivoCamTest && ./gradlew assembleDebug
            </pre>
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText('cd VivoCamTest && ./gradlew assembleDebug')}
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
