import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { MessageSquare, Zap, Shield, BarChart } from "lucide-react";
import { LogoSVG } from "../layouts/DashboardLayout";

export function LandingPage() {
  const features = [
    { icon: Zap, title: "Lightning Fast", desc: "Send thousands of messages in seconds with our optimized delivery engine." },
    { icon: Shield, title: "Bank-grade Security", desc: "Your data and your customers' data is encrypted and secure at all times." },
    { icon: BarChart, title: "Deep Analytics", desc: "Track open rates, replies, and conversions in real-time." },
  ];

  return (
    <div className="min-h-screen bg-background text-text-main flex flex-col relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-600/10 blur-[120px] pointer-events-none" />
      <nav className="container mx-auto px-6 h-20 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <LogoSVG />
        </div>
        <div className="flex items-center gap-4">
          <Link to="/dashboard">
            <Button>Open Dashboard</Button>
          </Link>
        </div>
      </nav>
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-brand-400 mb-8">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            Internal Alerting Platform is live
          </div>
          
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Client Alerting &<br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-brand-600">
              Notification System
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-text-muted max-w-2xl mb-10 leading-relaxed">
            Send critical alerts and important updates to your clients instantly with the Charotar Telelink internal communication platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link to="/dashboard">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 rounded-full">
                Open Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>
        <div className="w-full max-w-6xl mx-auto mt-32 grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
              className="p-8 rounded-3xl bg-surface/40 backdrop-blur-md border border-white/5 hover:border-brand-500/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-text-muted leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
