import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { SignalPathDiagram } from './SignalPathDiagram';

type StatusKind = 'possible' | 'conditional' | 'blocked';

interface FeasibilityRow {
  requirement: string;
  api: string;
  status: StatusKind;
  statusLabel: string;
  reason: string;
}

const FEASIBILITY_ROWS: FeasibilityRow[] = [
  {
    requirement: 'Incoming SIM Call Auto Answer',
    api: 'InCallService + call.answer()',
    status: 'conditional',
    statusLabel: 'शर्त के साथ',
    reason:
      'केवल तब संभव है जब यूज़र ऐप को Default Phone App (RoleManager.ROLE_DIALER) बनाए। पुराना TelecomManager.acceptRingingCall() API 28 में deprecated है और Android 15 में तृतीय-पक्ष ऐप्स के लिए अवरुद्ध है।',
  },
  {
    requirement: 'ग्राहक को SIM कॉल में MP3/WAV Welcome Audio सुनाना',
    api: 'AudioManager / MediaPlayer / AudioTrack',
    status: 'blocked',
    statusLabel: 'OS द्वारा अवरुद्ध',
    reason:
      'Android 15 Audio HAL और Qualcomm Snapdragon 4 Gen 2 DSP cellular voice uplink को अलग रखते हैं। CAPTURE_AUDIO_OUTPUT जैसी अनुमति केवल system/OEM-signed ऐप्स को मिलती है।',
  },
  {
    requirement: 'Welcome Message रिकॉर्ड करना व MP3/WAV चुनना',
    api: 'MediaRecorder + ActivityResultContracts.OpenDocument',
    status: 'possible',
    statusLabel: 'संभव',
    reason:
      'ऐप के अंदर आवाज़ रिकॉर्ड (AAC/M4A) करना, फोन से MP3/WAV फ़ाइल चुनकर सेव करना और लोकल स्पीकर पर सुनकर जाँचना पूरी तरह संभव है।',
  },
  {
    requirement: 'Incoming Call की लाइव स्थिति दिखाना',
    api: 'InCallService + Call.Callback + StateFlow',
    status: 'conditional',
    statusLabel: 'शर्त के साथ',
    reason:
      'Default Dialer Role होने पर रीयल-टाइम में Ringing, Auto-Answering, Active, Caller Number और Disconnected स्थिति दिखती है।',
  },
  {
    requirement: 'Auto Answer और Welcome Message ON/OFF टॉगल',
    api: 'Jetpack Compose + Material 3',
    status: 'possible',
    statusLabel: 'संभव',
    reason:
      'सरल हिंदी UI में सभी सेटिंग्स तुरंत नियंत्रित की जा सकती हैं। (नकली Uplink बटन शामिल नहीं किया गया है।)',
  },
  {
    requirement: 'फोन Restart के बाद सेटिंग्स सुरक्षित रखना',
    api: 'Jetpack DataStore + BootReceiver',
    status: 'possible',
    statusLabel: 'संभव',
    reason:
      'सभी सेटिंग्स और चुनी गई ऑडियो फ़ाइल का पाथ DataStore में स्थायी रूप से सेव रहते हैं।',
  },
  {
    requirement: 'बैकग्राउंड में भरोसेमंद ढंग से चलना (Vivo Y39 5G)',
    api: 'ForegroundService (phoneCall) + Battery Exemption',
    status: 'conditional',
    statusLabel: 'शर्त के साथ',
    reason:
      'Vivo Funtouch OS 15 आक्रामक रूप से बैकग्राउंड ऐप रोकता है। App Info में Autostart ON और Battery "Unrestricted" सेट करना अनिवार्य है।',
  },
  {
    requirement: 'स्पीकर पर लोकल ऑडियो टेस्ट (Acoustic Fallback)',
    api: 'CallAudioState.ROUTE_SPEAKER + MediaPlayer',
    status: 'conditional',
    statusLabel: 'अविश्वसनीय',
    reason:
      'ऑडियो केवल फोन के स्पीकर पर बजता है। Echo cancellation और VoLTE प्रोसेसिंग के कारण ग्राहक तक आवाज़ बहुत कम या बिल्कुल नहीं पहुँच सकती — इसलिए इसे असली समाधान नहीं कहा जा सकता।',
  },
];

function StatusBadge({ status, label }: { status: StatusKind; label: string }) {
  if (status === 'possible') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'conditional') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function FeasibilitySection() {
  return (
    <section id="feasibility" className="scroll-mt-24 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            01. तकनीकी व्यवहार्यता जाँच रिपोर्ट (Feasibility Audit)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            आपके <strong>Vivo Y39 5G</strong> (Android 15 · Funtouch OS 15 · Qualcomm Snapdragon 4 Gen 2) और <strong>Jio VoLTE/5G SIM</strong> पर सार्वजनिक Android APIs से क्या वास्तव में संभव है और क्या OS द्वारा अवरुद्ध है।
          </p>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-2 whitespace-nowrap">
          <span>API Level 35</span>
          <span aria-hidden="true">·</span>
          <span>बिना Root / बिना Hack</span>
        </div>
      </div>

      {/* Verdict Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-200 rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-slate-200">
        <div className="p-5 space-y-1.5">
          <StatusBadge status="conditional" label="Default Dialer आवश्यक" />
          <h3 className="text-base font-semibold text-slate-900 pt-1">
            Auto Answer संभव है
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            <code className="font-mono text-xs text-slate-800">ROLE_DIALER</code> और <code className="font-mono text-xs text-slate-800">InCallService</code> के साथ कॉल अपने आप रिसीव हो सकती है।
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <StatusBadge status="blocked" label="OS सुरक्षा द्वारा अवरुद्ध" />
          <h3 className="text-base font-semibold text-slate-900 pt-1">
            SIM Uplink ऑडियो असंभव
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            सामान्य Android ऐप किसी Jio SIM कॉल के दूसरे व्यक्ति को सीधे MP3/WAV ऑडियो नहीं सुना सकता।
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <StatusBadge status="possible" label="100% काम करता है" />
          <h3 className="text-base font-semibold text-slate-900 pt-1">
            असली विकल्प उपलब्ध
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cloud IVR + Call Forwarding या Jio Caller Tune (CRBT) से ग्राहक को साफ़ Welcome Message सुनाएँ।
          </p>
        </div>
      </div>

      {/* Visual Signal Path */}
      <SignalPathDiagram />

      {/* Requirement-by-Requirement Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            प्रत्येक आवश्यकता की API जाँच तालिका
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 w-[26%]">आवश्यकता</th>
                <th className="py-3 px-4 w-[22%]">Android API</th>
                <th className="py-3 px-4 w-[16%]">स्थिति</th>
                <th className="py-3 px-6 w-[36%]">स्पष्ट तकनीकी कारण</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {FEASIBILITY_ROWS.map((row) => (
                <tr key={row.requirement} className="hover:bg-slate-50/70 transition-colors align-top">
                  <td className="py-3.5 px-6 font-medium text-slate-900">
                    {row.requirement}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                    {row.api}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={row.status} label={row.statusLabel} />
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 leading-relaxed">
                    {row.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-world Alternatives for Zee Printing Center */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500">विकल्प 1 · अनुशंसित</div>
          <h4 className="text-base font-semibold text-slate-900">Cloud IVR + Call Forward</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            Exotel, MyOperator, Knowlarity या Tata Tele जैसे वर्चुअल नंबर पर Jio कॉल फ़ॉरवर्ड (<code className="font-mono text-xs">*21*number#</code>) करें। ग्राहक को 100% HD Welcome Message सुनाकर कॉल आपके Vivo Y39 5G पर ट्रांसफर हो जाएगी।
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500">विकल्प 2 · सबसे सरल</div>
          <h4 className="text-base font-semibold text-slate-900">Jio Business Caller Tune</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            कॉल रिसीव होने से पहले ही रिंगबैक टोन में ग्राहक को संदेश सुनाने का सबसे भरोसेमंद नेटवर्क-स्तरीय उपाय। कस्टम बिज़नेस ऑडियो के लिए Jio Business CRBT प्लान आवश्यक होता है।
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500">विकल्प 3 · इंटरनेट कॉलिंग</div>
          <h4 className="text-base font-semibold text-slate-900">VoIP / WebRTC ऐप</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            यदि कॉल सामान्य SIM नेटवर्क के बजाय SIP/WebRTC इंटरनेट कॉलिंग से ली जाए, तो ऑडियो स्ट्रीम में MP3/WAV Welcome Message मिलाना तकनीकी रूप से 100% संभव है।
          </p>
        </div>
      </div>
    </section>
  );
}
