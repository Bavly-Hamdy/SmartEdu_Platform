import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Upload, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { GradingResult } from "../types";

const MOCK_QUESTION = "أوجد حل المعادلة التفاضلية: dy/dx = 2x + 1";
const MOCK_MODEL_ANSWER = "dy = (2x + 1) dx -> بتكامل الطرفين: y = x^2 + x + C، حيث C هو ثابت التكامل.";
const MAX_SCORE = 10;

export default function StudentExam() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [result, setResult] = useState<GradingResult | null>(null);
  const [error, setError] = useState("");

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("لا يمكن الوصول للكاميرا. يرجى التأكد من الصلاحيات أو محاولة رفع الصورة يدوياً.");
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.6); // Compress to save bandwidth
        setImage(dataUrl);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const submitForGrading = async () => {
    if (!image) return;
    setIsGrading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image,
          questionText: MOCK_QUESTION,
          modelAnswer: MOCK_MODEL_ANSWER,
          maxScore: MAX_SCORE,
        }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        if (text.toLowerCase().includes("doctype html") || text.includes("<html")) {
          throw new Error("الخادم قيد الإقلاع حالياً. يرجى الانتظار والمحاولة مرة أخرى.");
        }
        throw new Error("استجابة غير صالحة من الخادم. " + text.slice(0, 50));
      }

      if (!res.ok) {
        throw new Error(data.error || "حدث خطأ أثناء الاتصال بالخادم");
      }

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ أثناء التصحيح. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsGrading(false);
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col font-sans text-slate-100" dir="rtl">
      <div className="max-w-2xl mx-auto space-y-6 w-full">
        
        {/* Header */}
        <div className="flex items-center gap-4 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer w-max mb-6">
          <Link to="/student" className="flex items-center gap-2">
            <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            <span className="uppercase tracking-widest text-xs font-bold">العودة للوحة التحكم</span>
          </Link>
        </div>

        {/* Question Card */}
        <div className="glass-panel p-6 border-l-4 border-l-indigo-500">
          <div className="flex justify-between items-start mb-4">
             <span className="px-3 py-1 bg-white/[0.05] text-slate-300 rounded-full text-[10px] uppercase font-bold tracking-widest border border-white/10">سؤال 1 / 1</span>
             <span className="text-slate-500 text-xs uppercase tracking-widest font-bold">{MAX_SCORE} درجات</span>
          </div>
          <h2 className="text-xl font-bold font-sans text-white leading-relaxed">{MOCK_QUESTION}</h2>
        </div>

        {/* Action Area */}
        <AnimatePresence mode="wait">
          {!image && !result && (
            <motion.div 
              key="capture"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel overflow-hidden"
            >
              <div className="p-6 text-center border-b border-white/10">
                <h3 className="font-bold text-lg mb-2 text-white">إرسال الإجابة</h3>
                <p className="text-sm text-slate-400">قم بحل السؤال في ورقة خارجية ثم التقط صورة واضحة للحل.</p>
              </div>
              
              <div className="p-6 bg-white/[0.02]">
                {!stream ? (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <button onClick={startCamera} className="primary-neon py-4 rounded-xl flex flex-col items-center justify-center gap-3 hover:scale-[1.02] transition-transform">
                       <Camera className="w-6 h-6" />
                       <span className="font-medium text-sm">فتح الكاميرا المقترحة</span>
                     </button>
                     <label className="bg-white/5 hover:bg-white/10 text-slate-200 py-4 rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all hover:scale-[1.02] border border-white/10">
                       <Upload className="w-6 h-6 text-slate-400" />
                       <span className="font-medium text-sm">رفع من المعرض</span>
                       <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileUpload} />
                     </label>
                   </div>
                ) : (
                  <div className="relative aspect-[3/4] sm:aspect-video rounded-xl overflow-hidden bg-black border border-white/10 mb-4">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-4 flex justify-center">
                      <button onClick={captureImage} className="w-16 h-16 rounded-full bg-white/20 border-4 border-white backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-colors shadow-2xl" />
                    </div>
                  </div>
                )}
                {error && (
                  <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm leading-relaxed">{error}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {image && !result && (
             <motion.div 
               key="confirm"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="glass-panel overflow-hidden"
             >
               <div className="p-2 bg-white/5 border-b border-white/10 flex justify-between items-center">
                 <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 px-4">مراجعة الصورة</span>
                 <button onClick={() => setImage(null)} className="p-2 text-slate-400 hover:text-white transition-colors" disabled={isGrading}>
                   <RefreshCw className="w-4 h-4" />
                 </button>
               </div>
               <img src={image} alt="Student answer" className="w-full max-h-[50vh] object-contain bg-black/50" />
               <div className="p-6 text-center">
                 {isGrading ? (
                   <div className="flex flex-col items-center gap-4">
                     <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                     <p className="text-indigo-300 font-medium animate-pulse text-sm tracking-wider">جاري التصحيح بالذكاء الاصطناعي...</p>
                   </div>
                 ) : (
                   <button onClick={submitForGrading} className="primary-neon w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform uppercase tracking-wider text-sm">
                     <Sparkles className="w-5 h-5" />
                     بدء التصحيح الذكي
                   </button>
                 )}
                  {error && (
                  <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm text-right">{error}</p>
                  </div>
                )}
               </div>
             </motion.div>
          )}

          {result && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel overflow-hidden"
            >
              <div className={`p-6 border-b text-center ${result.isCorrect ? 'bg-green-500/10 border-green-500/20' : 'bg-orange-500/10 border-orange-500/20'}`}>
                {result.isCorrect ? (
                  <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
                ) : (
                  <div className="w-12 h-12 rounded-full border-4 border-orange-400 flex items-center justify-center text-orange-400 mx-auto mb-3 font-bold text-xl">
                    {result.score}
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-1 text-white">
                  {result.score} <span className="text-slate-500 text-lg">/ {result.maxScore}</span>
                </h3>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-[10px] text-slate-500 mb-2 font-bold uppercase tracking-widest text-indigo-400">التغذية الراجعة من الذكاء الاصطناعي</h4>
                  <p className="text-slate-200 leading-relaxed p-4 bg-white/[0.03] border border-white/5 rounded-2xl italic dir-rtl">
                    "{result.feedbackArabic}"
                  </p>
                </div>
                
                {result.analysis.strengths.length > 0 && (
                  <div>
                     <h4 className="text-[10px] text-green-400 mb-2 font-bold uppercase tracking-widest">نقاط القوة</h4>
                    <ul className="space-y-2">
                      {result.analysis.strengths.map((s, i) => (
                         <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                           <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                           <span>{s}</span>
                         </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.analysis.missingElements.length > 0 && (
                  <div>
                    <h4 className="text-[10px] text-orange-400 mb-2 font-bold uppercase tracking-widest">ملاحظات و نواقص</h4>
                    <ul className="space-y-2">
                      {result.analysis.missingElements.map((m, i) => (
                         <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                           <AlertCircle className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                           <span>{m}</span>
                         </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4 border-t border-white/10 mt-6">
                   <button onClick={() => {setImage(null); setResult(null);}} className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl font-bold uppercase tracking-widest text-xs transition-colors border border-white/10">
                     المحاولة مرة أخرى
                   </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
