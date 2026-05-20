import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, AlertTriangle, CheckCircle2, Award, ShieldAlert } from "lucide-react";

// Mock data
const INITIAL_QUESTIONS = [
  { id: 1, question: "ما هو ناتج تكامل 2x؟", options: ["x^2", "x^2 + C", "2", "2x^2"], correct: 1 },
  { id: 2, question: "ما هو تفاضل sin(x)؟", options: ["cos(x)", "-cos(x)", "sin(x)", "-sin(x)"], correct: 0 },
  { id: 3, question: "حل المعادلة 2x + 4 = 10", options: ["2", "3", "4", "5"], correct: 1 },
  { id: 4, question: "ما هو لوغاريتم 100 للأساس 10؟", options: ["10", "2", "1", "100"], correct: 1 },
];

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function StudentMcqExam() {
  const [examState, setExamState] = useState<"intro" | "running" | "ended">("intro");
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(60 * 10); // 10 minutes
  const [warnings, setWarnings] = useState(0);
  const [score, setScore] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize and shuffle questions
  useEffect(() => {
    const shuffledQuestions = shuffleArray(INITIAL_QUESTIONS).map((q) => {
      // We need to keep track of the correct answer after shuffling options
      const originalOptions = [...q.options];
      const correctText = originalOptions[q.correct];
      const shuffledOptions = shuffleArray(originalOptions);
      const newCorrectIndex = shuffledOptions.indexOf(correctText);
      return { ...q, options: shuffledOptions, correct: newCorrectIndex };
    });
    setQuestions(shuffledQuestions);
  }, []);

  // Timer logic
  useEffect(() => {
    let timer: any;
    if (examState === "running" && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            submitExam(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examState, timeLeft]);

  // Anti-cheating logic (Visibility / Blur)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (examState === "running" && document.hidden) {
        handleViolation();
      }
    };

    const handleBlur = () => {
      if (examState === "running") {
        handleViolation();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [examState, warnings]);

  const handleViolation = () => {
    if (warnings >= 2) {
      // Force submit on 3rd violation
      alert("تم سحب ورقة الامتحان بسبب تكرار محاولة الغش أو الخروج من التطبيق.");
      submitExam();
    } else {
      setWarnings((w) => w + 1);
      alert(`تحذير (${warnings + 1}/3): لا تقم بمغادرة صفحة الامتحان أو فتح نوافذ أخرى، وإلا سيتم إنهاء امتحانك.`);
    }
  };

  const startExam = async () => {
    try {
      if (containerRef.current && containerRef.current.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen request failed", err);
    }
    setExamState("running");
  };

  const handleOptionSelect = (optionIndex: number) => {
    setAnswers({ ...answers, [currentQIndex]: optionIndex });
  };

  const nextQuestion = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      submitExam();
    }
  };

  const submitExam = (autoSubmit = false) => {
    let currentScore = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct) {
        currentScore++;
      }
    });
    setScore(currentScore);
    setExamState("ended");
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
    } catch (e) {}
    
    if (autoSubmit) {
      alert("انتهى الوقت! تم تسليم إجاباتك تلقائياً.");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      ref={containerRef} 
      className="min-h-screen bg-[#050507] p-4 md:p-8 flex flex-col font-sans text-slate-100 select-none" 
      dir="rtl"
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onPaste={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
    >
      
      {examState === "intro" && (
        <div className="max-w-2xl mx-auto w-full h-full flex flex-col justify-center mt-20">
          <Link to="/student" className="flex items-center gap-2 mb-8 text-slate-400 hover:text-slate-200 transition-colors w-max">
            <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            <span className="uppercase tracking-widest text-xs font-bold">العودة</span>
          </Link>

          <div className="glass-panel p-8 md:p-12 text-center border border-indigo-500/20">
            <h1 className="text-3xl font-bold mb-4 text-white">امتحان الرياضيات (MCQ)</h1>
            <p className="text-slate-400 mb-8 leading-relaxed">
              هذا الامتحان يحتوي على {questions.length} أسئلة اختيار من متعدد. مدة الامتحان 10 دقائق.
            </p>

            <div className="flex flex-col gap-4 text-sm text-slate-300 text-right bg-white/[0.02] p-6 rounded-2xl mb-8 border border-white/5">
              <h3 className="font-bold text-red-400 flex items-center gap-2 mb-2">
                <ShieldAlert className="w-5 h-5" /> تعليمات هامة (مكافحة الغش):
              </h3>
              <ul className="list-disc list-inside space-y-2">
                <li>سيتم عرض الامتحان في <b>وضع ملء الشاشة (Full Screen)</b>.</li>
                <li>يمنع منعاً باتاً الخروج من المتصفح أو فتح نوافذ أخرى.</li>
                <li>عند اكتشاف خروجك من الصفحة سيتم تحذيرك، وفي المرة الثالثة سيتم <b>سحب ورقة الامتحان تلقائياً</b>.</li>
                <li>لتوفير بيئة عادلة، <b>تم تعطيل (النسخ، اللصق، والنقر بزر الماوس الأيمن)</b>.</li>
                <li>توزيع الأسئلة والاختيارات عشوائي لكل طالب.</li>
              </ul>
            </div>

            <button
              onClick={startExam}
              className="primary-neon w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm hover:scale-[1.02]"
            >
              بدء الامتحان الآن
            </button>
          </div>
        </div>
      )}

      {examState === "running" && (
        <div className="max-w-3xl mx-auto w-full flex flex-col flex-1">
          {/* Top Bar */}
          <div className="flex items-center justify-between bg-white/[0.03] border border-white/10 p-4 rounded-2xl mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <Clock className="w-5 h-5" />
              </div>
              <span className={`font-mono text-xl font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-slate-200'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>

            {warnings > 0 && (
              <div className="flex items-center gap-2 text-orange-400 text-xs font-bold bg-orange-400/10 px-3 py-1.5 rounded-full border border-orange-400/20">
                <AlertTriangle className="w-4 h-4" />
                <span>تحذيرات: {warnings}/3</span>
              </div>
            )}
            
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 bg-white/5 px-4 py-2 rounded-xl">
              سؤال {currentQIndex + 1} من {questions.length}
            </div>
          </div>

          {/* Question Area */}
          {questions.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-panel p-6 md:p-10 mb-8 border-l-4 border-l-indigo-500"
              >
                <h2 className="text-xl md:text-2xl font-bold text-white leading-relaxed mb-8">
                  {questions[currentQIndex].question}
                </h2>

                <div className="grid grid-cols-1 gap-4">
                  {questions[currentQIndex].options.map((opt: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      className={`p-4 rounded-xl border text-right transition-all flex items-center justify-between ${
                        answers[currentQIndex] === idx
                          ? "bg-indigo-600/20 border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.2)] text-white"
                          : "bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/[0.05] hover:border-white/20"
                      }`}
                    >
                      <span>{opt}</span>
                      {answers[currentQIndex] === idx && (
                        <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Bottom Bar */}
          <div className="mt-auto flex justify-between items-center bg-white/[0.02] border border-white/5 p-4 rounded-2xl">
              <button 
                onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQIndex === 0}
                className="px-6 py-3 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 text-slate-300 font-bold text-xs uppercase tracking-widest rounded-xl transition-colors shrink-0"
              >
                السابق
              </button>
              
              <button
                 onClick={nextQuestion}
                 className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors shadow-[0_10px_20px_rgba(79,70,229,0.3)] shrink-0"
              >
                {currentQIndex === questions.length - 1 ? 'إنهاء وتسليم' : 'التالي'}
              </button>
          </div>
        </div>
      )}

      {examState === "ended" && (
         <div className="max-w-2xl mx-auto w-full h-full flex flex-col justify-center mt-10">
           <div className="glass-panel p-8 md:p-12 text-center border border-white/10 relative overflow-hidden">
             
             {/* Certificate effect for perfect score */}
             {score === questions.length && (
                <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
                  <div className="absolute top-[-50%] right-[-50%] w-[200%] h-[200%] opacity-20 animate-spin" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, #fbbf24 90deg, transparent 180deg)' }} />
                </div>
             )}

             <div className="relative z-10">
                <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-2xl ${score === questions.length ? 'bg-amber-500 text-white shadow-amber-500/50' : 'bg-indigo-600 text-white'}`}>
                  {score === questions.length ? <Award className="w-10 h-10" /> : <CheckCircle2 className="w-10 h-10" />}
                </div>
                
                <h2 className="text-3xl font-bold text-white mb-2">
                  {score === questions.length ? 'أداء استثنائي!' : 'تم تسليم الامتحان بنجاح'}
                </h2>
                
                <p className="text-slate-400 mb-8">
                  {score === questions.length ? 'لقد حصلت على العلامة الكاملة، تم إصدار شهادة تفوق لك.' : 'شكرًا لك، يمكنك مراجعة تقاريرك في لوحة التحكم.'}
                </p>

                <div className="inline-block p-6 bg-white/[0.03] border border-white/10 rounded-3xl mb-8">
                  <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">النتيجة النهائية</p>
                  <p className="text-5xl font-bold text-white">{score} <span className="text-2xl text-slate-500">/ {questions.length}</span></p>
                </div>

                <div className="flex gap-4 justify-center">
                  <Link to="/student" className="px-6 py-3 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl font-bold text-sm transition-colors uppercase tracking-widest">
                    العودة للرئيسية
                  </Link>
                  {score === questions.length && (
                    <button 
                       onClick={() => alert("تم تحميل الشهادة بصيغة PDF بنجاح!")}
                       className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold text-sm rounded-xl transition-colors uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                    >
                      تحميل الشهادة
                    </button>
                  )}
                </div>
             </div>
           </div>
         </div>
      )}
    </div>
  );
}
