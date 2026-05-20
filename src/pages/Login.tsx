import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import { GraduationCap, Sparkles, ArrowRight, ShieldCheck, User } from "lucide-react";

export default function Login() {
  const { user, login } = useAuth();
  const [step, setStep] = useState<"onboarding" | "login">("onboarding");

  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden text-slate-100 font-sans" dir="rtl">
      
      {/* Abstract Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {step === "onboarding" ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md w-full glass-panel p-8 flex flex-col items-center text-center z-10"
          >
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10 shadow-inner">
              <GraduationCap className="w-8 h-8 text-indigo-400" />
            </div>
            <h1 className="text-3xl font-bold mb-3 tracking-tight text-white">SmartEdu <span className="text-indigo-400">AI</span></h1>
            <p className="text-slate-400 mb-8 leading-relaxed text-sm">
              تجربة تعليمية مدعومة بالذكاء الاصطناعي. تصحيح آلي للمقالات وتوليد ذكي للامتحانات.
            </p>
            
            <button
              onClick={() => setStep("login")}
              className="w-full flex items-center justify-center gap-2 primary-neon py-3 px-6 rounded-2xl font-bold uppercase tracking-wider text-sm"
            >
              البدء الآن
              <ArrowRight className="w-4 h-4 mr-2 rtl:rotate-180" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full glass-panel p-8 z-10"
          >
            <h2 className="text-2xl font-bold mb-6 text-center text-white">تسجيل الدخول الديمو</h2>
            <div className="space-y-4">
              <button
                onClick={() => login("student")}
                className="w-full relative group overflow-hidden bg-white/[0.03] border border-white/5 hover:border-indigo-500/50 p-4 rounded-2xl flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-200">دخول كطالب</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Ahmed Student</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 rtl:rotate-180 transition-colors" />
              </button>

              <button
                onClick={() => login("admin")}
                className="w-full relative group overflow-hidden bg-white/[0.03] border border-white/5 hover:border-indigo-500/50 p-4 rounded-2xl flex items-center justify-between transition-colors"
              >
                 <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-200">دخول كمدير/معلم</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Dr. Admin</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 rtl:rotate-180 transition-colors" />
              </button>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-center text-slate-500 mt-8">
              هذه نسخة تجريبية لا تتطلب إدخال بريد إلكتروني
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
