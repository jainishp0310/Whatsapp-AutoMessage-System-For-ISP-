import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Settings as SettingsIcon,
  Link2, 
  Bell, 
  User, 
  CreditCard, 
  Eye, 
  EyeOff, 
  Save, 
  CheckCircle2, 
  Clock, 
  Sparkles,
  Database,
  ShieldCheck,
  Check
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { getSettings, updateSettings } from "../api/api";

export function Settings() {
  const [settingsId, setSettingsId] = useState(1);
  const [activeTab, setActiveTab] = useState("api");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [twilioAccountSid, setTwilioAccountSid] = useState("");
  const [twilioAuthToken, setTwilioAuthToken] = useState("");
  const [twilioWhatsappNumber, setTwilioWhatsappNumber] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [isSavingAPI, setIsSavingAPI] = useState(false);
  const [prefs, setPrefs] = useState({
    alertReceipts: true,
    systemOutages: true,
    weeklyDigest: false,
    soundAlerts: true
  });
  const [companyName, setCompanyName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await getSettings();
      if (data && data.length > 0) {
        const activeSettings = data[0];
        setSettingsId(activeSettings.id);
        setCompanyName(activeSettings.company_name);
        setAdminEmail(activeSettings.admin_email);
        setSupportPhone(activeSettings.support_phone);
        setTimezone(activeSettings.timezone);
        setTwilioAccountSid(activeSettings.twilio_account_sid);
        setTwilioAuthToken(activeSettings.twilio_auth_token);
        setTwilioWhatsappNumber(activeSettings.twilio_whatsapp_number);
        setPrefs({
          alertReceipts: activeSettings.alert_receipts,
          systemOutages: activeSettings.system_outages,
          weeklyDigest: activeSettings.weekly_digest,
          soundAlerts: activeSettings.sound_alerts
        });
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  };

  const togglePref = async (key) => {
    const nextVal = !prefs[key];
    const updatedPrefs = { ...prefs, [key]: nextVal };
    setPrefs(updatedPrefs);

    try {
      await updateSettings(settingsId, {
        company_name: companyName,
        admin_email: adminEmail,
        support_phone: supportPhone,
        timezone: timezone,
        twilio_account_sid: twilioAccountSid,
        twilio_auth_token: twilioAuthToken,
        twilio_whatsapp_number: twilioWhatsappNumber,
        alert_receipts: key === "alertReceipts" ? nextVal : prefs.alertReceipts,
        system_outages: key === "systemOutages" ? nextVal : prefs.systemOutages,
        weekly_digest: key === "weeklyDigest" ? nextVal : prefs.weeklyDigest,
        sound_alerts: key === "soundAlerts" ? nextVal : prefs.soundAlerts
      });
      setToastMessage("Notification preferences updated!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Failed to save notification preferences:", error);
    }
  };

  const handleSaveAPI = async (e) => {
    e.preventDefault();
    setIsSavingAPI(true);
    try {
      await updateSettings(settingsId, {
        company_name: companyName,
        admin_email: adminEmail,
        support_phone: supportPhone,
        timezone: timezone,
        twilio_account_sid: twilioAccountSid,
        twilio_auth_token: twilioAuthToken,
        twilio_whatsapp_number: twilioWhatsappNumber,
        alert_receipts: prefs.alertReceipts,
        system_outages: prefs.systemOutages,
        weekly_digest: prefs.weeklyDigest,
        sound_alerts: prefs.soundAlerts
      });
      setToastMessage("WhatsApp API credentials saved successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Failed to save API credentials:", error);
    } finally {
      setIsSavingAPI(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateSettings(settingsId, {
        company_name: companyName,
        admin_email: adminEmail,
        support_phone: supportPhone,
        timezone: timezone,
        twilio_account_sid: twilioAccountSid,
        twilio_auth_token: twilioAuthToken,
        twilio_whatsapp_number: twilioWhatsappNumber,
        alert_receipts: prefs.alertReceipts,
        system_outages: prefs.systemOutages,
        weekly_digest: prefs.weeklyDigest,
        sound_alerts: prefs.soundAlerts
      });
      setToastMessage("Company profile updated successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Failed to save company profile:", error);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const tabs = [
    { id: "api", label: "WhatsApp API", icon: Link2 },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "profile", label: "Company Profile", icon: User },
    { id: "billing", label: "Plan & Usage", icon: CreditCard },
  ];

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 right-4 sm:right-8 z-50 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-xl text-emerald-400 shadow-xl shadow-emerald-950/20 flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div className="text-sm font-semibold">{toastMessage}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings Console</h1>
        <p className="text-text-muted">Configure your WhatsApp Cloud API keys, control alerting profiles, and manage subscription quotas.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-3 flex flex-col gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all ${
                  isActive 
                    ? "bg-brand-500/10 border border-brand-500/20 text-brand-400 shadow-lg shadow-brand-500/5" 
                    : "bg-surface/30 border border-transparent text-text-muted hover:bg-white/5 hover:text-white"
                }`}
              >
                <tab.icon className={`w-4 h-4 ${isActive ? "text-brand-400" : "text-text-muted"}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === "api" && (
              <motion.div
                key="api"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Link2 className="w-5 h-5 text-brand-400" />
                      WhatsApp Cloud API Settings
                    </CardTitle>
                    <CardDescription>Link your Facebook developer credentials to route messages directly through your official numbers.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveAPI} className="space-y-5">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Twilio Account SID</label>
                          <Input
                            type="text"
                            placeholder="Enter Twilio Account SID"
                            value={twilioAccountSid}
                            onChange={(e) => setTwilioAccountSid(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Twilio Auth Token</label>
                          <div className="relative">
                            <Input
                              type={showToken ? "text" : "password"}
                              placeholder="Enter Twilio Auth Token"
                              value={twilioAuthToken}
                              onChange={(e) => setTwilioAuthToken(e.target.value)}
                              required
                              className="pr-12 font-mono text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => setShowToken(!showToken)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
                            >
                              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Twilio WhatsApp Number</label>
                        <Input
                          type="text"
                          placeholder="e.g. whatsapp:+14155238886"
                          value={twilioWhatsappNumber}
                          onChange={(e) => setTwilioWhatsappNumber(e.target.value)}
                          required
                          className="font-mono text-xs"
                        />
                      </div>

                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex gap-3 text-xs text-text-muted leading-relaxed">
                        <Database className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block mb-0.5">Webhook Setup</span>
                          Set this URL in your Twilio Console for Incoming Messages: <span className="font-mono text-brand-400">http://127.0.0.1:8000/api/webhook/twilio/</span>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-white/5">
                        <Button type="submit" disabled={isSavingAPI} className="gap-2">
                          {isSavingAPI ? (
                            <>
                              <Clock className="w-4 h-4 animate-spin" />
                              Saving API keys...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              Save API Credentials
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            {activeTab === "notifications" && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-brand-400" />
                      Alerting & Notification Controls
                    </CardTitle>
                    <CardDescription>Control triggers for system telemetry digests and client alerting callbacks.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-sm font-semibold text-white block">Delivery Receipt Triggers</span>
                        <span className="text-xs text-text-muted">Push immediate updates back to sent history logs when a user reads an alert.</span>
                      </div>
                      <button 
                        onClick={() => togglePref("alertReceipts")}
                        className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                          prefs.alertReceipts ? "bg-brand-500" : "bg-surface-hover border border-white/10"
                        }`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className={`w-4 h-4 rounded-full bg-white`}
                          style={{ marginLeft: prefs.alertReceipts ? "auto" : "0" }}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-sm font-semibold text-white block">System Critical Notifications</span>
                        <span className="text-xs text-text-muted">Alert system administrators automatically if any message delivery failure spike exceeds 5%.</span>
                      </div>
                      
                      <button 
                        onClick={() => togglePref("systemOutages")}
                        className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                          prefs.systemOutages ? "bg-brand-500" : "bg-surface-hover border border-white/10"
                        }`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className={`w-4 h-4 rounded-full bg-white`}
                          style={{ marginLeft: prefs.systemOutages ? "auto" : "0" }}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-sm font-semibold text-white block">Weekly Analytics Reports</span>
                        <span className="text-xs text-text-muted">Email structured summaries of campaign open rates, failed dispatches, and click analytics.</span>
                      </div>
                      
                      <button 
                        onClick={() => togglePref("weeklyDigest")}
                        className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                          prefs.weeklyDigest ? "bg-brand-500" : "bg-surface-hover border border-white/10"
                        }`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className={`w-4 h-4 rounded-full bg-white`}
                          style={{ marginLeft: prefs.weeklyDigest ? "auto" : "0" }}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-sm font-semibold text-white block">Sound Alerts on Dispatch</span>
                        <span className="text-xs text-text-muted">Play a subtle sound notification upon successful broadcast queues.</span>
                      </div>
                      
                      <button 
                        onClick={() => togglePref("soundAlerts")}
                        className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                          prefs.soundAlerts ? "bg-brand-500" : "bg-surface-hover border border-white/10"
                        }`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className={`w-4 h-4 rounded-full bg-white`}
                          style={{ marginLeft: prefs.soundAlerts ? "auto" : "0" }}
                        />
                      </button>
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            )}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-brand-400" />
                      Company Alerting Profile
                    </CardTitle>
                    <CardDescription>Manage organization contacts, timezone synchronization, and admin mail relays.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Organization Name</label>
                        <Input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Administrator Email</label>
                          <Input
                            type="email"
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Support Hotline Number</label>
                          <Input
                            type="text"
                            value={supportPhone}
                            onChange={(e) => setSupportPhone(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Timezone Region</label>
                        <select
                          value={timezone}
                          onChange={(e) => setTimezone(e.target.value)}
                          className="flex h-10 w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 backdrop-blur-sm transition-all"
                        >
                          <option value="Asia/Kolkata" className="bg-surface text-white">Indian Standard Time (IST) - UTC+5:30</option>
                          <option value="America/New_York" className="bg-surface text-white">Eastern Time (EST) - UTC-5:00</option>
                          <option value="Europe/London" className="bg-surface text-white">Greenwich Mean Time (GMT) - UTC+0:00</option>
                        </select>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-white/5">
                        <Button type="submit" disabled={isSavingProfile} className="gap-2">
                          {isSavingProfile ? (
                            <>
                              <Clock className="w-4 h-4 animate-spin" />
                              Updating profile...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              Update Company Profile
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            {activeTab === "billing" && (
              <motion.div
                key="billing"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-brand-400" />
                      Plan & Usage Quota
                    </CardTitle>
                    <CardDescription>Track monthly message distribution and active alerting limits.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider block mb-0.5">Current Subscription</span>
                        <span className="text-lg font-bold text-white block">Enterprise Alerting Plan</span>
                        <span className="text-xs text-text-muted mt-1 block">Custom package for Charotar Telelink internal alerts</span>
                      </div>
                      
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 text-xs font-bold shrink-0 self-start sm:self-auto">
                        <ShieldCheck className="w-4 h-4" />
                        Contract Active
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-end text-xs">
                        <span className="font-semibold text-text-muted uppercase tracking-wider">Monthly Alert Quota Used</span>
                        <span className="font-mono text-white font-bold">124,592 / 500,000 sent <span className="text-brand-400 ml-1">(24.9% quota)</span></span>
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-white/5 border border-white/5 overflow-hidden p-0.5">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: "24.9%" }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 shadow-md shadow-brand-500/20"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between text-[10px] text-text-muted font-mono pt-1">
                        <span>Reset Date: June 01, 2026</span>
                        <span>Daily Limit: Unlimited</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                      <div className="p-3.5 rounded-xl bg-surface/50 border border-white/5">
                        <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold block mb-1">Alert Senders</span>
                        <span className="text-lg font-bold text-white block">1 Official Number</span>
                        <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">✓ Connected</span>
                      </div>
                      
                      <div className="p-3.5 rounded-xl bg-surface/50 border border-white/5">
                        <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold block mb-1">Direct Callback Hook</span>
                        <span className="text-lg font-bold text-white block">Real-time Webhook</span>
                        <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">✓ Connected</span>
                      </div>
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
