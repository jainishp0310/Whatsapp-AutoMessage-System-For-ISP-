import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { MessageSquare, LayoutDashboard, Users, Settings, LogOut, Menu, X, BarChart3, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../lib/utils";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Messages", href: "/dashboard/messages", icon: MessageSquare },
  { name: "Contacts", href: "/dashboard/contacts", icon: Users },
  { name: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export const LogoSVG = () => (
  <div className="flex items-center bg-white px-3.5 py-1.5 rounded-lg shadow-sm border border-slate-100 select-none">
    <img 
      src="/logo.svg" 
      className="h-9 w-auto object-contain transition-all hover:scale-[1.02]" 
      alt="Charotar Telelink Logo" 
    />
  </div>
);

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-16 border-b border-white/5 bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <LogoSVG />
          </Link>
          <nav className="hidden md:flex items-center gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                    isActive 
                      ? "bg-brand-500/10 text-brand-400" 
                      : "text-text-muted hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-4 border-l border-white/10 pl-4">
            <a 
              href="http://127.0.0.1:8000/admin/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium text-text-muted hover:text-brand-400 transition-colors mr-2"
            >
              <Shield className="w-4 h-4" />
              Admin Portal
            </a>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-medium text-text-muted hover:text-red-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
          <button 
            className="md:hidden p-2 -mr-2 text-text-muted hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-b border-white/5 bg-surface/95 backdrop-blur-xl absolute top-16 left-0 right-0 z-40"
          >
            <div className="p-4 space-y-2 flex flex-col">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    location.pathname === item.href
                      ? "bg-brand-500/10 text-brand-400" 
                      : "text-text-muted hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
              <hr className="border-white/5 my-2" />
              <a 
                href="http://127.0.0.1:8000/admin/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-muted hover:bg-brand-500/10 hover:text-brand-400 transition-all"
              >
                <Shield className="w-5 h-5" />
                Admin Portal
              </a>
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-muted hover:bg-red-500/10 hover:text-red-400 transition-all"
              >
                <LogOut className="w-5 h-5" />
                Log Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
