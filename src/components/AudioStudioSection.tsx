import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileAudio,
  Mic,
  Play,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { WELCOME_MESSAGE_HI } from '../data/androidProjectFiles';

interface AudioStudioSectionProps {
  onAudioReady?: (audioBlob: Blob | null, fileName: string) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function AudioStudioSection({ onAudioReady }: AudioStudioSectionProps) {
  const [messageText, setMessageText] = useState<string>(() => {
    try {
      return localStorage.getItem('zee_welcome_script') || WELCOME_MESSAGE_HI;
    } catch {
      return WELCOME_MESSAGE_HI;
    }
  });
  const [copied, setCopied] = useState(false);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioFileName, setAudioFileName] = useState<string>('');
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [errorNotice, setErrorNotice] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('zee_welcome_script', messageText);
    } catch {
      // Ignore storage errors
    }
  }, [messageText]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioUrl]);

  const clearCurrentAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioBlob(null);
    setAudioFileName('');
    setAudioDuration(null);
    setStatusNotice('');
    setErrorNotice('');
    onAudioReady?.(null, '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleStartRecording = async () => {
    setErrorNotice('');
    setStatusNotice('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorNotice('आपका ब्राउज़र माइक्रोफ़ोन रिकॉर्डिंग सपोर्ट नहीं करता। कृपया MP3/WAV फ़ाइल चुनें।');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const mimeType = preferredTypes.find(
        (type) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const finalType = recorder.mimeType || 'audio/webm';
        const ext = finalType.includes('mp4')
          ? 'm4a'
          : finalType.includes('ogg')
          ? 'ogg'
          : 'webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        const fileName = `zee_welcome_message.${ext}`;

        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setAudioFileName(fileName);
        setStatusNotice(`आवाज़ सफलतापूर्वक रिकॉर्ड हो गई (${fileName})।`);
        onAudioReady?.(blob, fileName);

        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setErrorNotice('माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में Mic Allow करें या MP3/WAV फ़ाइल चुनें।');
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorNotice('');

    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioBlob(file);
    setAudioUrl(url);
    setAudioFileName(file.name);
    setAudioDuration(null);
    setStatusNotice(`ऑडियो फ़ाइल लोड हो गई: ${file.name}। यह ZIP डाउनलोड में भी शामिल की जाएगी।`);
    onAudioReady?.(file, file.name);
  };

  const handleDownloadAudio = () => {
    if (!audioUrl || !audioFileName) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = audioFileName;
    a.click();
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorNotice('टेक्स्ट कॉपी नहीं हो सका। कृपया मैन्युअल रूप से कॉपी करें।');
    }
  };

  const handleSpeakPreview = () => {
    setErrorNotice('');
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorNotice('आपका ब्राउज़र टेक्स्ट-टू-स्पीच सपोर्ट नहीं करता।');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(messageText);
    utterance.lang = 'hi-IN';
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    } else {
      setStatusNotice('ब्राउज़र में हिंदी आवाज़ पैक उपलब्ध नहीं है — डिफ़ॉल्ट आवाज़ का उपयोग किया जा रहा है।');
    }

    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      setErrorNotice('स्पीच प्रीव्यू चलाने में समस्या आई।');
    };

    setIsSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section id="audio-studio" className="scroll-mt-24 space-y-6">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          02. Welcome Message ऑडियो स्टूडियो
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
          यहाँ अपना हिंदी Welcome Message रिकॉर्ड करें या MP3/WAV फ़ाइल चुनकर सुनें। चुनी हुई ऑडियो फ़ाइल आपके डाउनलोड किए गए Android Project ZIP (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">app/src/main/assets/</code>) में अपने आप जुड़ जाएगी।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Script Box */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              स्वागत संदेश स्क्रिप्ट (हिंदी)
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {messageText.length} अक्षर
            </span>
          </div>

          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            rows={5}
            aria-label="Welcome Message स्क्रिप्ट"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-3 text-sm leading-relaxed text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] resize-none"
          />

          <div className="flex flex-wrap items-center gap-2.5 mt-auto">
            <button
              type="button"
              onClick={handleSpeakPreview}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0B3C66] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
            >
              {isSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isSpeaking ? 'रोकें' : 'बोलकर सुनें'}
            </button>

            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              {copied ? 'कॉपी हो गया' : 'स्क्रिप्ट कॉपी करें'}
            </button>

            {messageText !== WELCOME_MESSAGE_HI && (
              <button
                type="button"
                onClick={() => setMessageText(WELCOME_MESSAGE_HI)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                मूल संदेश लाएँ
              </button>
            )}
          </div>
        </div>

        {/* Real Recorder & File Picker */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              रिकॉर्डिंग या MP3/WAV अपलोड
            </h3>
            {isRecording && (
              <span className="text-xs font-mono font-semibold text-red-700 tabular-nums">
                REC {formatSeconds(recordSeconds)}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            सीधे माइक्रोफ़ोन से रिकॉर्ड करें या अपने कंप्यूटर/फोन से तैयार MP3/WAV फ़ाइल चुनें। (यह स्थानीय ब्राउज़र टूल है — ऑडियो किसी बाहरी सर्वर पर नहीं भेजा जाता।)
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isRecording ? (
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <Mic className="w-4 h-4" />
                आवाज़ रिकॉर्ड करें
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
              >
                <Square className="w-4 h-4" />
                रिकॉर्डिंग रोकें
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              <FileAudio className="w-4 h-4" />
              MP3 / WAV चुनें
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/ogg,audio/webm,audio/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {audioUrl && audioBlob ? (
            <div className="mt-2 pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-medium text-slate-900 truncate max-w-[260px]">
                  {audioFileName}
                </span>
                <span className="tabular-nums">
                  {(audioBlob.size / 1024).toFixed(1)} KB
                  {audioDuration !== null && ` · ${formatSeconds(audioDuration)}`}
                </span>
              </div>

              <audio
                controls
                src={audioUrl}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur)) setAudioDuration(dur);
                }}
                className="w-full h-10"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadAudio}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  ऑडियो डाउनलोड करें
                </button>
                <button
                  type="button"
                  onClick={clearCurrentAudio}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-red-700 hover:bg-red-50 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  हटाएँ
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-auto pt-4 border-t border-slate-200 text-xs text-slate-500 flex items-center gap-2">
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>कोई ऑडियो फ़ाइल लोड नहीं है। Cloud IVR या Android ऐप के लिए अभी रिकॉर्ड या अपलोड करें।</span>
            </div>
          )}

          {statusNotice && (
            <p className="text-xs text-emerald-700 font-medium">{statusNotice}</p>
          )}
          {errorNotice && (
            <p className="text-xs text-red-700 font-medium">{errorNotice}</p>
          )}
        </div>
      </div>
    </section>
  );
}
