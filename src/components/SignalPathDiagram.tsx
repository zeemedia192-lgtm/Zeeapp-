import { useState } from 'react';

type PathMode = 'android_sim' | 'cloud_ivr';

export function SignalPathDiagram() {
  const [mode, setMode] = useState<PathMode>('android_sim');

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            ऑडियो सिग्नल मार्ग (Vivo Y39 5G · Jio VoLTE/5G)
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            देखें कि Android 15 में SIM कॉल के दौरान आपका MP3/WAV ग्राहक तक क्यों नहीं पहुँचता और सही समाधान कैसे काम करता है।
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start sm:self-auto"
          role="tablist"
          aria-label="सिग्नल मार्ग चुनें"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'android_sim'}
            onClick={() => setMode('android_sim')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
              mode === 'android_sim'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            सामान्य Android SIM कॉल
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cloud_ivr'}
            onClick={() => setMode('cloud_ivr')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
              mode === 'cloud_ivr'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cloud IVR (सही समाधान)
          </button>
        </div>
      </div>

      <div className="pt-6">
        {mode === 'android_sim' ? (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 880 260"
                className="w-full min-w-[660px] h-auto"
                role="img"
                aria-label="Android SIM Call Audio Isolation Diagram"
              >
                <defs>
                  <marker id="arrow-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F4C81" />
                  </marker>
                  <marker id="arrow-block" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C1C" />
                  </marker>
                  <marker id="arrow-local" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                  </marker>
                </defs>

                {/* Top row: Real cellular hardware uplink */}
                <rect x="20" y="26" width="180" height="72" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="110" y="56" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">हार्डवेयर माइक्रोफ़ोन</text>
                <text x="110" y="76" textAnchor="middle" fill="#475569" fontSize="11">Vivo Y39 5G Mic</text>

                <line x1="200" y1="62" x2="262" y2="62" stroke="#0F4C81" strokeWidth="2" markerEnd="url(#arrow-ok)" />

                <rect x="268" y="26" width="210" height="72" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.25" />
                <text x="373" y="56" textAnchor="middle" fill="#0A2E4D" fontSize="13" fontWeight="600">Android Audio HAL / DSP</text>
                <text x="373" y="76" textAnchor="middle" fill="#1E40AF" fontSize="11">Snapdragon 4 Gen 2 Modem</text>

                <line x1="478" y1="62" x2="540" y2="62" stroke="#0F4C81" strokeWidth="2" markerEnd="url(#arrow-ok)" />

                <rect x="546" y="26" width="142" height="72" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="617" y="56" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">Jio VoLTE / 5G</text>
                <text x="617" y="76" textAnchor="middle" fill="#475569" fontSize="11">Cellular Uplink</text>

                <line x1="688" y1="62" x2="736" y2="62" stroke="#0F4C81" strokeWidth="2" markerEnd="url(#arrow-ok)" />

                <rect x="742" y="26" width="118" height="72" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.25" />
                <text x="801" y="56" textAnchor="middle" fill="#14532D" fontSize="13" fontWeight="600">ग्राहक</text>
                <text x="801" y="76" textAnchor="middle" fill="#166534" fontSize="11">Caller Ear</text>

                {/* Security boundary line */}
                <line x1="20" y1="126" x2="860" y2="126" stroke="#FCA5A5" strokeWidth="1.5" strokeDasharray="6 6" />
                <rect x="275" y="114" width="330" height="24" rx="4" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1" />
                <text x="440" y="130" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="600">
                  OS सुरक्षा दीवार: CAPTURE_AUDIO_OUTPUT केवल System ऐप्स के लिए
                </text>

                {/* Bottom row: Third-party app */}
                <rect x="20" y="162" width="220" height="72" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="130" y="191" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">Zee Welcome Caller App</text>
                <text x="130" y="211" textAnchor="middle" fill="#475569" fontSize="11">MediaPlayer / AudioTrack</text>

                {/* Blocked path to Modem */}
                <path d="M 240 182 L 373 182 L 373 106" fill="none" stroke="#B91C1C" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#arrow-block)" />
                <rect x="285" y="148" width="176" height="22" rx="4" fill="#FEE2E2" />
                <text x="373" y="163" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="600">अवरुद्ध — कोई Public API नहीं</text>

                {/* Allowed path to local speaker */}
                <line x1="240" y1="212" x2="540" y2="212" stroke="#475569" strokeWidth="1.75" markerEnd="url(#arrow-local)" />
                <rect x="546" y="176" width="210" height="72" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="651" y="205" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">केवल लोकल स्पीकर / ईयरपीस</text>
                <text x="651" y="225" textAnchor="middle" fill="#475569" fontSize="11">फोन के बाहर आवाज़ (Uplink नहीं)</text>
              </svg>
            </div>
            <p className="text-sm text-slate-600">
              <strong className="text-slate-900">निष्कर्ष:</strong> आप <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">ROLE_DIALER</code> से कॉल अपने आप रिसीव (Auto Answer) कर सकते हैं, लेकिन किसी सामान्य Kotlin ऐप से सीधे Jio कॉल के Uplink में ग्राहक को Welcome Audio सुनाना Android 15 द्वारा अवरुद्ध है।
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 880 180"
                className="w-full min-w-[660px] h-auto"
                role="img"
                aria-label="Cloud IVR Call Forwarding Audio Architecture"
              >
                <defs>
                  <marker id="arrow-ivr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#15803D" />
                  </marker>
                </defs>

                <rect x="16" y="44" width="132" height="84" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="82" y="79" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">ग्राहक कॉल</text>
                <text x="82" y="99" textAnchor="middle" fill="#475569" fontSize="11">Jio नंबर डायल</text>

                <line x1="148" y1="86" x2="196" y2="86" stroke="#15803D" strokeWidth="2" markerEnd="url(#arrow-ivr)" />

                <rect x="202" y="44" width="150" height="84" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.25" />
                <text x="277" y="75" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">Jio Call Forward</text>
                <text x="277" y="95" textAnchor="middle" fill="#475569" fontSize="11">*21*VirtualNum#</text>
                <text x="277" y="112" textAnchor="middle" fill="#64748B" fontSize="10">नेटवर्क स्तर पर</text>

                <line x1="352" y1="86" x2="400" y2="86" stroke="#15803D" strokeWidth="2" markerEnd="url(#arrow-ivr)" />

                <rect x="406" y="34" width="218" height="104" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
                <text x="515" y="66" textAnchor="middle" fill="#14532D" fontSize="13" fontWeight="600">Cloud IVR सर्वर</text>
                <text x="515" y="87" textAnchor="middle" fill="#166534" fontSize="11">Exotel / MyOperator / Tata</text>
                <text x="515" y="108" textAnchor="middle" fill="#15803D" fontSize="11" fontWeight="600">100% HD Welcome Message</text>

                <line x1="624" y1="86" x2="672" y2="86" stroke="#15803D" strokeWidth="2" markerEnd="url(#arrow-ivr)" />

                <rect x="678" y="44" width="186" height="84" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.25" />
                <text x="771" y="75" textAnchor="middle" fill="#0A2E4D" fontSize="13" fontWeight="600">आपका Vivo Y39 5G</text>
                <text x="771" y="95" textAnchor="middle" fill="#1E40AF" fontSize="11">सीधी बातचीत कनेक्ट</text>
                <text x="771" y="112" textAnchor="middle" fill="#1E40AF" fontSize="10">कोई Root या Hack नहीं</text>
              </svg>
            </div>
            <p className="text-sm text-slate-600">
              <strong className="text-slate-900">क्यों बेहतर है:</strong> आपका ग्राहक आपका वही पुराना Jio नंबर डायल करता है। कॉल नेटवर्क स्तर पर Cloud IVR पर जाकर 100% साफ़ हिंदी में <em>"नमस्कार! Zee प्रिंटिंग सेंटर में आपका स्वागत है..."</em> सुनाती है, और फिर तुरंत आपके Vivo Y39 5G पर जुड़ जाती है।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
