import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut, UploadCloud, Users, FileText, Bot, Zap, Camera, ShieldAlert, CheckCircle2, ChevronRight, X, Sparkles, User } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';
import { motion, AnimatePresence } from "motion/react";

const chartData = [
  { name: 'الأسبوع 1', score: 65 },
  { name: 'الأسبوع 2', score: 72 },
  { name: 'الأسبوع 3', score: 85 },
  { name: 'الأسبوع 4', score: 80 },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeModal, setActiveModal] = useState<"none" | "generate" | "review" | "analytics" | "students">("none");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [generationPrompt, setGenerationPrompt] = useState("قم بتوليد 10 أسئلة MCQ متوسطة الصعوبة من هذا الملف، وأرجع النتيجة بصيغة JSON صارمة.");
  const [generatedExam, setGeneratedExam] = useState<any>(null);

  const handleGenerateExam = async () => {
    if (!selectedFile) {
      alert("الرجاء اختيار ملف PDF أولاً");
      return;
    }
    setIsGenerating(true);
    
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", "امتحان مولد بالذكاء الاصطناعي");
      formData.append("duration", "15");
      formData.append("questionCount", "5");

      const res = await fetch("/api/exam/generate", {
        method: "POST",
        body: formData,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        if (text.toLowerCase().includes("doctype html") || text.includes("<html")) {
          throw new Error("الخادم قيد الإقلاع حالياً (يتم إعادة تشغيل السيرفر). يرجى الانتظار ثواني قليلة والمحاولة مرة أخرى.");
        }
        throw new Error("استجابة غير صالحة من الخادم. أعد المحاولة.");
      }

      if (!res.ok) {
        throw new Error(data.error || "حدث خطأ أثناء الاتصال بالخادم");
      }

      setGeneratedExam(data);
      setActiveModal("review");
    } catch (error: any) {
      alert("فشل التوليد: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 flex flex-col p-4 md:p-6 overflow-hidden font-sans select-none" dir="rtl">
      
      {/* Header */}
      <header className="flex justify-between items-center mb-6 border-b border-white/10 pb-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.5)]">
             <Bot className="w-6 h-6 text-white" />
           </div>
           <h1 className="text-xl font-bold tracking-tight text-white">EduVision <span className="text-indigo-400">AI</span></h1>
        </div>
        <div className="flex items-center gap-6">
           <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-semibold text-indigo-400">
             <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span> 24 طالب نشط
           </div>
           <div className="flex items-center gap-4 pr-6 border-r border-white/10">
             <div className="text-left hidden sm:block">
               <p className="text-[10px] text-slate-500 uppercase tracking-widest text-right">مرحباً بك،</p>
               <p className="text-sm font-bold text-white uppercase tracking-wider text-right">{user?.name}</p>
             </div>
             <button onClick={logout} className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full border-2 border-white/20 flex items-center justify-center hover:scale-105 transition-transform" title="تسجيل الخروج">
                <LogOut className="w-4 h-4 text-white" />
             </button>
           </div>
        </div>
      </header>

      {/* Main Bento Grid */}
      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-3 gap-4 flex-1 max-w-7xl mx-auto w-full">
        
        {/* Leaderboard - Col 1 Row 1-3 */}
        <div className="lg:col-span-1 lg:row-span-3 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col gap-4 backdrop-blur-xl hover:border-white/20 transition-colors">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center justify-between">
            <span>قائمة المتصدرين (XP)</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </h3>
          <div className="flex flex-col gap-3 flex-1 overflow-hidden mt-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-colors">
                <span className="text-sm font-black text-indigo-400 w-4">{i}</span>
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                  {i}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-slate-200">طالب {i}</p>
                  <p className="text-[10px] text-slate-500">{2500 - (i * 125)} XP</p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setActiveModal("students")} className="w-full py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 transition-colors uppercase tracking-widest mt-auto text-slate-300">
            إدارة بيانات الطلاب
          </button>
        </div>

        {/* AI Insights - Col 2-3 Row 1-2 */}
        <div onClick={() => setActiveModal("analytics")} className="md:col-span-1 lg:col-span-2 lg:row-span-2 bg-gradient-to-br from-indigo-600/20 to-transparent border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col cursor-pointer transition-transform hover:scale-[1.01]">
          <div className="absolute top-0 right-0 p-8 opacity-20 transform translate-x-4 -translate-y-4 pointer-events-none">
             <Zap className="w-48 h-48 text-indigo-400" strokeWidth={1} />
          </div>
          <div className="mb-auto relative z-10">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-md border border-indigo-500/20 flex items-center gap-1 w-max">
              <Sparkles className="w-3 h-3" /> تحليل أداء الدفعة (AI)
            </span>
            <h2 className="text-2xl sm:text-3xl font-light text-white mt-4 max-w-md leading-relaxed">
              تحسن أداء الطلاب بنسبة <span className="font-bold italic text-indigo-400 underline decoration-indigo-400/50 underline-offset-8">15%</span> الأسبوع الماضي.
            </h2>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed w-3/4">
               💡 نصيحة المساعد الذكي: لوحظ أن 70% من الطلاب يواجهون صعوبة في الباب الثالث (التفاضل)، يُنصح بمراجعته المحاضرة القادمة.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8 relative z-10">
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">معدل الإنجاز</p>
              <p className="text-3xl font-bold text-white">94.2%</p>
              <div className="mt-3 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                 <div className="h-full bg-green-400 w-[94.2%]"></div>
              </div>
            </div>
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">متوسط الدرجات</p>
              <p className="text-3xl font-bold text-white">B+</p>
              <p className="text-[10px] text-green-400 mt-2 font-mono">+4.2 pts من الشهر الماضي</p>
            </div>
          </div>
        </div>

        {/* Pending OCR - Col 4 Row 1 */}
        <div className="md:col-span-1 lg:col-span-1 lg:row-span-1 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl">
           <div className="flex justify-between items-start">
             <div className="p-3 bg-orange-500/10 rounded-2xl border border-orange-500/20 text-orange-400">
               <FileText className="w-5 h-5" />
             </div>
             <span className="text-[10px] text-slate-500 bg-white/5 px-2 py-1 rounded border border-white/5">تصحيح ذكي معلق</span>
           </div>
           <div>
             <p className="text-3xl font-bold mb-1 text-white">14</p>
             <p className="text-xs text-slate-400 font-medium">ورقة إجابة بانتظار المراجعة</p>
           </div>
        </div>

        {/* Generate Exam Target - Col 4 Row 2 */}
        <div onClick={() => setActiveModal("generate")} className="md:col-span-1 lg:col-span-1 lg:row-span-1 bg-indigo-600 rounded-3xl p-5 flex flex-col justify-between shadow-[0_20px_40px_rgba(79,70,229,0.3)] border border-white/20 cursor-pointer hover:scale-[1.02] transition-transform group overflow-hidden relative">
           <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/20 to-transparent"></div>
           <div className="flex justify-between items-start relative z-10">
             <div className="p-3 bg-white/20 rounded-2xl text-white backdrop-blur-sm border border-white/20">
               <Camera className="w-5 h-5" />
             </div>
             <span className="bg-white/20 text-white text-[10px] px-2 py-1 rounded-full border border-white/10 font-bold uppercase tracking-widest group-hover:bg-white flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                استخراج <Sparkles className="w-3 h-3" />
             </span>
           </div>
           <div className="relative z-10 mt-4">
             <p className="text-white text-lg font-bold mb-1">امتحان ذكي</p>
             <p className="text-indigo-200 text-[10px] font-medium leading-relaxed">توليد من صورة أو ملف PDF بواسطة Gemini AI</p>
           </div>
        </div>

        {/* Latest AI Grading - Col 2-3 Row 3 */}
         <div className="md:col-span-1 lg:col-span-2 lg:row-span-1 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col sm:flex-row gap-6 backdrop-blur-xl relative overflow-hidden">
          <div className="flex-1 flex flex-col justify-center sm:border-l sm:border-white/5 sm:pl-4">
            <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> أحدث تصحيح (Multimodal AI)</span>
            <p className="text-sm text-slate-300 leading-relaxed italic dir-rtl">"إجابة ممتازة، لقد قمت بتوضيح خطوات الحل بدقة. ولكن يرجى الانتباه لمعامل الضرب في الخطوة الأخيرة..."</p>
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200">الدرجة: 18/20</span>
              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-orange-400 w-[90%]"></div>
              </div>
            </div>
          </div>
          <div className="w-full sm:w-24 flex sm:flex-col flex-row items-center justify-center gap-4 sm:gap-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-white/5 sm:border-t-0">
            <div className="w-16 h-16 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-xs font-bold text-indigo-400">
              90%
            </div>
            <p className="text-[10px] text-slate-500 sm:mt-2 text-center uppercase font-bold tracking-widest">الدقة</p>
          </div>
        </div>

        {/* Upload Dropzone - Col 4 Row 3 */}
        <div onClick={() => setActiveModal("generate")} className="md:col-span-1 lg:col-span-1 lg:row-span-1 bg-[#121215] border-2 border-dashed border-white/10 rounded-3xl p-5 flex flex-col items-center justify-center text-center hover:border-indigo-500/50 cursor-pointer transition-all group">
           <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-indigo-500/20 group-hover:scale-110 transition-transform">
             <UploadCloud className="w-6 h-6 text-slate-400 group-hover:text-indigo-400" />
           </div>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">رفع محاضرة PDF</p>
           <p className="text-[10px] text-slate-600 mt-2">وسيقوم الذكاء الاصطناعي بتوليد الأسئلة</p>
        </div>

      </main>

      {/* Generation Modal (Exam from PDF/Image) */}
      <AnimatePresence>
        {activeModal === "generate" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               exit={{ scale: 0.9, y: 20 }}
               className="bg-[#121215] border border-white/10 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl"
            >
               <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                 <h2 className="text-lg font-bold text-white flex items-center gap-2">
                   <Bot className="w-5 h-5 text-indigo-400" /> الذكاء الاصطناعي - توليد الامتحانات
                 </h2>
                 <button onClick={() => setActiveModal("none")} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               
               <div className="p-8">
                 <div className="border-2 border-dashed border-indigo-500/30 bg-indigo-500/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-48 mb-6 relative overflow-hidden group">
                   <input type="file" accept=".pdf,image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                   <UploadCloud className="w-10 h-10 text-indigo-400 mb-3 group-hover:scale-110 transition-transform" />
                   <p className="text-slate-200 font-medium mb-1">
                     {selectedFile ? selectedFile.name : "اسحب ملف الـ PDF هنا أو اضغط للاختيار"}
                   </p>
                   <p className="text-slate-500 text-xs">يدعم أيضاً صور الامتحانات الورقية بخط اليد لاستخراجها</p>
                 </div>

                 <div className="space-y-4 mb-8">
                   <div>
                     <label className="text-xs text-slate-400 font-bold mb-2 uppercase tracking-widest block">التعليمات للذكاء الاصطناعي (Prompt)</label>
                     <textarea 
                        value={generationPrompt}
                        onChange={(e) => setGenerationPrompt(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none h-20 resize-none font-sans" 
                      />
                   </div>
                 </div>

                 <button 
                    onClick={handleGenerateExam}
                    disabled={isGenerating || !selectedFile}
                    className="w-full primary-neon py-4 rounded-xl font-bold flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   {isGenerating ? (
                     <>
                       <Sparkles className="w-5 h-5 animate-spin" />
                       جاري التحليل واستخراج البيانات...
                     </>
                   ) : (
                     <>
                       <Bot className="w-5 h-5" />
                       استخراج وتوليد الامتحان الآن
                     </>
                   )}
                 </button>
               </div>
            </motion.div>
          </motion.div>
        )}

        {/* Review Generated Exam Modal */}
        {activeModal === "review" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               exit={{ scale: 0.9, y: 20 }}
               className="bg-[#121215] border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
               <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                 <h2 className="text-lg font-bold text-white flex items-center gap-2">
                   <FileText className="w-5 h-5 text-indigo-400" /> مراجعة وتعديل الامتحان
                 </h2>
                 <button onClick={() => setActiveModal("none")} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               
               <div className="p-6 overflow-y-auto flex-1">
                 
                 <div className="flex gap-4 mb-8">
                   <div className="flex-1">
                     <label className="text-[10px] text-slate-400 font-bold mb-2 uppercase tracking-widest block">عنوان الامتحان</label>
                     <input type="text" className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none" defaultValue={generatedExam?.title || "امتحان تم توليده"} />
                   </div>
                   <div className="w-1/3">
                     <label className="text-[10px] text-slate-400 font-bold mb-2 uppercase tracking-widest block">الزمن الكلي (دقائق)</label>
                     <input type="number" className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none" defaultValue={generatedExam?.duration || 10} />
                   </div>
                 </div>

                 <div className="space-y-4">
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">الأسئلة المستخرجة (يمكن التعديل)</h3>
                   
                   {(generatedExam?.questions || [1, 2]).map((q: any, index: number) => (
                     <div key={q.id || index} className="bg-white/[0.03] border border-white/5 rounded-2xl p-5">
                       <input type="text" className="w-full bg-transparent border-none text-slate-200 font-bold text-lg focus:outline-none mb-4" defaultValue={q.text || `ما هو تعريف المفهوم رقم ${q}؟`} />
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                         {(q.options || ["الاختيار الأول", "الاختيار الثاني", "الاختيار الثالث", "الاختيار الرابع"]).map((opt: string, i: number) => (
                           <div key={i} className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5">
                             <input type="radio" name={`q${q.id || index}`} defaultChecked={q.correctAnswer === i || (!q.options && i === 0)} className="accent-indigo-500 w-4 h-4" />
                             <input type="text" className="bg-transparent border-none text-slate-300 text-sm focus:outline-none flex-1" defaultValue={opt} />
                           </div>
                         ))}
                       </div>
                       {q.explanation && (
                         <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300">
                           <span className="font-bold">التفسير:</span> {q.explanation}
                         </div>
                       )}
                     </div>
                   ))}
                   
                   <button className="w-full py-4 border-2 border-dashed border-white/10 rounded-2xl text-slate-400 font-bold hover:bg-white/5 hover:border-white/20 transition-colors flex items-center justify-center gap-2">
                     + إضافة سؤال جديد
                   </button>
                 </div>

               </div>
               
               <div className="p-6 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-4">
                 <div className="flex gap-4">
                   <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                     <input type="checkbox" className="accent-indigo-500 w-4 h-4 rounded" defaultChecked />
                     تفعيل عشوائية الأسئلة
                   </label>
                 </div>
                 <div className="flex items-center gap-4">
                   <button className="px-6 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-widest rounded-xl transition-colors border border-white/10">
                     حفظ كمسودة (Draft)
                   </button>
                   <button onClick={() => { alert('تم نشر الامتحان بنجاح!'); setActiveModal('none'); }} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors shadow-[0_10px_20px_rgba(79,70,229,0.3)]">
                     نشر للطلاب الآن
                   </button>
                 </div>
               </div>
            </motion.div>
          </motion.div>
        )}

        {/* Analytics Modal */}
        {activeModal === "analytics" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               exit={{ scale: 0.9, y: 20 }}
               className="bg-[#121215] border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
               <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                 <h2 className="text-lg font-bold text-white flex items-center gap-2">
                   <LineChart className="w-5 h-5 text-indigo-400" /> تحليلات الدفعة الشاملة المعتمدة على الذكاء الاصطناعي
                 </h2>
                 <button onClick={() => setActiveModal("none")} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               
               <div className="p-6 overflow-y-auto">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                   <div className="bg-white/[0.03] p-5 rounded-2xl border border-white/5">
                     <p className="text-xs text-slate-500 mb-1">متوسط أداء الدفعة</p>
                     <p className="text-3xl font-bold text-white">82%</p>
                   </div>
                   <div className="bg-white/[0.03] p-5 rounded-2xl border border-white/5">
                     <p className="text-xs text-slate-500 mb-1">الأسئلة المجابة يدويا</p>
                     <p className="text-3xl font-bold text-white">1,245</p>
                   </div>
                   <div className="bg-white/[0.03] p-5 rounded-2xl border border-white/5">
                     <p className="text-xs text-slate-500 mb-1">تنبيهات الغش المسجلة</p>
                     <p className="text-3xl font-bold text-orange-400">12</p>
                   </div>
                 </div>

                 <div className="mb-6 bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
                   <h3 className="font-bold text-white mb-6">معدل التقدم الأسبوعي</h3>
                   <div className="h-64 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <Line 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#818cf8" 
                            strokeWidth={3} 
                            dot={{ r: 6, fill: "#4f46e5", stroke: "#fff", strokeWidth: 2 }}
                            activeDot={{ r: 8 }} 
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                        </LineChart>
                     </ResponsiveContainer>
                   </div>
                 </div>
               </div>
            </motion.div>
          </motion.div>
        )}
        {/* Students Modal */}
        {activeModal === "students" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               exit={{ scale: 0.9, y: 20 }}
               className="bg-[#121215] border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
               <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                 <h2 className="text-lg font-bold text-white flex items-center gap-2">
                   <Users className="w-5 h-5 text-indigo-400" /> إدارة بيانات الطلاب وأذونات الدخول
                 </h2>
                 <button onClick={() => setActiveModal("none")} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               
               <div className="p-6 overflow-y-auto">
                 <div className="space-y-4">
                   {[
                     { id: 101, name: 'سارة محمد', email: 'sara@example.com', date: 'نشط الآن', status: 'active', xp: 2450 },
                     { id: 102, name: 'عمر خالد', email: 'omar@example.com', date: 'منذ 5 ساعات', status: 'pending', xp: 0 },
                     { id: 103, name: 'ريما علي', email: 'reema@example.com', date: 'أمس', status: 'active', xp: 1800 },
                     { id: 104, name: 'أحمد محمود', email: 'ahmed@example.com', date: 'منذ يومين', status: 'blocked', xp: 1200 },
                   ].map(student => (
                     <div key={student.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl hover:border-white/10 transition-colors">
                       <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-slate-400">
                           <User className="w-6 h-6" />
                         </div>
                         <div>
                           <div className="flex items-center gap-2">
                             <h4 className="font-bold text-slate-200">{student.name}</h4>
                             {student.status === 'active' && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                             {student.status === 'pending' && <span className="w-2 h-2 rounded-full bg-orange-400"></span>}
                             {student.status === 'blocked' && <span className="w-2 h-2 rounded-full bg-red-500"></span>}
                           </div>
                           <div className="flex gap-3 text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                             <span>{student.email}</span>
                             <span>• {student.date}</span>
                             <span>• {student.xp} XP</span>
                           </div>
                         </div>
                       </div>
                       <div className="flex items-center gap-2 mt-4 sm:mt-0">
                         {student.status === 'pending' ? (
                           <button className="text-xs uppercase tracking-widest px-4 py-2 bg-green-500/20 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white rounded-xl transition-colors font-bold">
                             تفعيل الحساب
                           </button>
                         ) : student.status === 'active' ? (
                           <button className="text-xs uppercase tracking-widest px-4 py-2 bg-red-500/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-colors font-bold">
                             حظر الطالب
                           </button>
                         ) : (
                           <button className="text-xs uppercase tracking-widest px-4 py-2 bg-slate-500/20 border border-slate-500/20 text-slate-400 hover:bg-slate-500 hover:text-white rounded-xl transition-colors font-bold">
                             رفع الحظر
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
