import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { TrendingUp, FileText, Camera, Zap, LogOut } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

const chartData = [
  { name: 'السبت', score: 65 },
  { name: 'الأحد', score: 72 },
  { name: 'الإثنين', score: 85 },
  { name: 'الثلاثاء', score: 80 },
  { name: 'الأربعاء', score: 92 },
  { name: 'الخميس', score: 95 },
];

export default function StudentDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen p-6 md:p-8 flex flex-col font-sans text-slate-100" dir="rtl">
      
      {/* Header */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between border-b border-white/10 pb-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.5)]">
            <span className="text-xl font-bold animate-pulse">👋</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white flex gap-1">
            مرحباً، <span className="text-indigo-400">{user?.name.split(" ")[0]}</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-semibold text-indigo-400">
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span> جاهز لاختبار اليوم؟
          </div>
          <div className="flex items-center gap-3 pr-6 border-r border-white/10">
            <button 
              onClick={logout}
              className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="max-w-6xl w-full mx-auto flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-3 gap-4 relative z-10">
        
        {/* Leaderboard - Col 1, Row 1-3 */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 lg:row-span-3 glass-panel p-5 flex flex-col gap-4"
        >
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right w-full">ترتيب المتصدرين (XP)</h3>
          
          <div className="flex flex-col gap-3 flex-1 overflow-hidden">
            {[1, 2, 3, 4, 5, 6].map((pos) => (
              <div key={pos} className={`flex items-center gap-3 p-3 bg-white/[0.03] border border-white/5 rounded-2xl`}>
                <span className="text-sm font-black text-indigo-400 w-4">{pos}</span>
                <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center ${pos === 2 ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                  {pos === 2 ? 'أنت' : pos}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-slate-200">{pos === 2 ? 'أنت (Ahmed)' : `طالب ${Math.floor(Math.random()*100)}`}</p>
                  <p className="text-[10px] text-slate-500">{2450 - (pos*150)} XP</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 transition-colors uppercase tracking-widest mt-auto">
            عرض التحليلات
          </button>
        </motion.div>

        {/* AI Insight & Progress Chart - Col 2-3, Row 1-2 */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="sm:col-span-2 lg:row-span-2 bg-gradient-to-br from-indigo-600/20 to-transparent border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col"
        >
          <div className="absolute top-0 left-0 p-8 opacity-20 transform -translate-x-4 -translate-y-4 pointer-events-none">
             <Zap className="w-48 h-48 text-indigo-400" strokeWidth={1} />
          </div>
          <div className="mb-auto relative z-10">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-md">تحليل المستوى</span>
            <h2 className="text-xl sm:text-2xl font-light text-white mt-4 max-w-md leading-tight">
              أداؤك تحسن بنسبة <span className="font-bold italic text-indigo-400 underline decoration-indigo-400/50 underline-offset-8">15%</span> في الرياضيات هذا الأسبوع.
            </h2>
          </div>
          
          {/* Recharts Area */}
          <div className="h-28 w-full mt-4 flex items-end">
             <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#818cf8" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: "#4f46e5", stroke: "#fff", strokeWidth: 2 }}
                    activeDot={{ r: 6 }} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </LineChart>
             </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 relative z-10">
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">دقة الإجابات</p>
              <p className="text-xl sm:text-2xl font-bold text-white">94.2%</p>
            </div>
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl flex flex-col justify-between">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">معدل الإنجاز</p>
              <div className="flex items-center gap-2">
                 <p className="text-xl sm:text-2xl font-bold text-green-400">B+</p>
                 <span className="text-[10px] text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full">↑ 4 pts</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Paper Task - Col 4 Row 1 */}
        <Link to="/student/exam" className="block sm:col-span-1 lg:row-span-1">
          <motion.div 
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             className="bg-indigo-600 h-full rounded-3xl p-5 flex flex-col justify-between shadow-[0_20px_40px_rgba(79,70,229,0.3)] border border-white/20 hover:scale-[1.02] transition-transform"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-white/20 rounded-2xl text-white">
                <Camera className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-white text-lg font-bold mb-1">امتحان ورقي</p>
              <p className="text-indigo-200 text-[10px] sm:text-xs">حل بخط اليد وصور إجابتك</p>
            </div>
          </motion.div>
        </Link>
        
        {/* Objective Task - Col 4 Row 2 */}
        <Link to="/student/mcq" className="block sm:col-span-1 lg:row-span-1">
          <motion.div 
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             className="bg-white/[0.03] border border-white/10 h-full rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl hover:scale-[1.02] transition-transform hover:border-emerald-500/50"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-slate-200 text-lg font-bold mb-1">امتحان موضوعي</p>
              <p className="text-slate-400 text-[10px] sm:text-xs">اختبار اختيارات (MCQ)</p>
            </div>
          </motion.div>
        </Link>

        {/* Latest Grading Panel - Col 2-4 Row 3 */}
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="sm:col-span-2 lg:col-span-3 lg:row-span-1 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col sm:flex-row gap-6 backdrop-blur-xl relative overflow-hidden"
        >
          <div className="flex-1 flex flex-col justify-center sm:border-l sm:border-white/5 sm:pl-4">
            <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-2">أحدث تصحيح (AI)</span>
            <p className="text-sm text-slate-300 leading-relaxed italic dir-rtl">"إجابة ممتازة، لقد قمت بتوضيح خطوات الحل بدقة. ولكن يرجى الانتباه للإشارة في الخطوة الأخيرة..."</p>
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200">الدرجة: 9/10</span>
              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-orange-400 w-[90%]"></div>
              </div>
            </div>
          </div>
          <div className="w-full sm:w-24 sm:border-r sm:border-white/5 flex sm:flex-col flex-row items-center justify-center gap-4 sm:gap-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-white/5 sm:border-t-0">
            <div className="w-16 h-16 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-xs font-bold text-indigo-400">
              90%
            </div>
            <p className="text-[10px] text-slate-500 sm:mt-2 text-center uppercase">الدقة</p>
          </div>
        </motion.div>

        {/* Exam History - Col 1 Row 3 */}
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="sm:col-span-1 lg:col-span-1 lg:row-span-1 bg-white/[0.03] border border-white/10 h-full rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl"
        >
          <div className="flex justify-between items-center mb-4">
             <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-slate-400" />
             </div>
             <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">سجل الامتحانات</span>
          </div>
          <div className="space-y-3 flex-1 overflow-hidden">
             <div className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-white/5">
                <span className="text-xs text-slate-300">الرياضيات (MCQ)</span>
                <span className="text-xs font-bold text-green-400">10/10</span>
             </div>
             <div className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-white/5">
                <span className="text-xs text-slate-300">فيزياء - مقالي</span>
                <span className="text-xs font-bold text-orange-400">8.5/10</span>
             </div>
          </div>
          <button className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] uppercase tracking-widest font-bold text-indigo-400 transition-colors">
            عرض كل السجل
          </button>
        </motion.div>

      </div>
    </div>
  );
}
