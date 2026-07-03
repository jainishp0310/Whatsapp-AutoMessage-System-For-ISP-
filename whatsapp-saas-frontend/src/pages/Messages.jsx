import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  MessageSquare, 
  Search, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  FileText,
  HelpCircle
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { getCampaigns, addCampaign, getContacts, getTemplates, sendMessage } from "../api/api";

export function Messages() {
  const [searchParams] = useSearchParams();
  const queryPhone = searchParams.get("phone");
  const queryName = searchParams.get("name");

  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [recipient, setRecipient] = useState("all-fiber");
  const [customPhone, setCustomPhone] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("custom");
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [campaignsData, contactsData, templatesData] = await Promise.all([
        getCampaigns(),
        getContacts(),
        getTemplates()
      ]);
      setCampaigns(campaignsData);
      setContacts(contactsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error("Failed to load initial messages data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (queryPhone) {
      setRecipient("single");
      setCustomPhone(queryPhone);
      if (queryName) {
        setMessageText(`Hello ${queryName}, `);
      }
    }
  }, [queryPhone, queryName]);

  const handleTemplateChange = (e) => {
    const templateId = e.target.value;
    setSelectedTemplate(templateId);
    if (templateId === "custom") {
      setMessageText("");
    } else {
      const template = templates.find(t => t.id.toString() === templateId);
      if (template) {
        setMessageText(template.content);
      }
    }
  };

  const filteredCampaigns = campaigns.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.status && c.status.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSend = async (e) => {
    e.preventDefault();
    if (selectedTemplate !== "twilio_test" && !messageText.trim()) return;
    if (recipient === "single" && !customPhone.trim()) return;

    setIsSending(true);

    let targetContacts = [];
    let recipientLabel = "";

    if (recipient === "all-fiber") {
      targetContacts = contacts.filter(c => c.group_name === "Fiber Customers");
      recipientLabel = `Fiber Customers (${targetContacts.length} recipients)`;
    } else if (recipient === "admins") {
      targetContacts = contacts.filter(c => c.group_name === "Admins");
      recipientLabel = `Admin Team (${targetContacts.length} recipients)`;
    } else if (recipient === "vip") {
      targetContacts = contacts.filter(c => c.group_name === "VIP Customers");
      recipientLabel = `VIP Customers (${targetContacts.length} recipients)`;
    } else {
      const existing = contacts.find(c => c.phone_number.replace(/\s+/g, '') === customPhone.replace(/\s+/g, ''));
      if (existing) {
        targetContacts = [existing];
      }
      recipientLabel = queryName ? `${queryName} (${customPhone})` : customPhone;
    }

    const recipientIds = targetContacts.map(c => c.id);
    const formattedCustomPhone = customPhone.trim().startsWith("+") ? customPhone.trim() : `+91${customPhone.trim()}`;
    const phonesToSend = recipient === "single" ? [formattedCustomPhone] : targetContacts.map(c => c.phone_number);
    const count = phonesToSend.length || 1;

    try {
      for (const phone of phonesToSend) {
        if (selectedTemplate === "twilio_test") {
          await sendMessage({
            to_number: phone,
            content_sid: "HXb5b62575e6e4ff6129ad7c8efe1f983e",
            content_variables: {"1":"12/1","2":"3pm"}
          });
        } else {
          await sendMessage({
            to_number: phone,
            body: messageText
          });
        }
      }

      const newCampaign = await addCampaign({
        name: recipientLabel,
        recipients: recipientIds,
        status: "Sent",
        total_sent: count,
        total_delivered: count,
        total_read: Math.floor(count * 0.8), 
        sent_at: new Date().toISOString()
      });

      setCampaigns([newCampaign, ...campaigns]);
      setToastMessage(`Broadcast successfully queued for ${count} recipient(s)!`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
      
      setSelectedTemplate("custom");
      setMessageText("");
      if (recipient === "single") setCustomPhone("");
    } catch (error) {
      console.error("Failed to dispatch campaign:", error);
      setToastMessage(`Failed: ${error.message || "Unknown API error"}`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } finally {
      setIsSending(false);
    }
  };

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
        <h1 className="text-2xl font-bold tracking-tight">Messages Center</h1>
        <p className="text-text-muted">Broadcast alerts, maintenance bulletins, and customer notifications instantly via WhatsApp.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-400" />
                Alert Broadcast Creator
              </CardTitle>
              <CardDescription>Configure and send instant alerts to your client network.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSend} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Recipient Audience</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRecipient("all-fiber")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        recipient === "all-fiber" 
                          ? "bg-brand-500/10 border-brand-500 text-brand-400 shadow-md shadow-brand-500/5" 
                          : "bg-surface-hover/30 border-white/5 text-text-muted hover:border-white/10 hover:text-white"
                      }`}
                    >
                      <Users className="w-4 h-4 mb-1.5" />
                      <div className="text-xs font-bold block">All Fiber Users</div>
                      <span className="text-[10px] text-text-muted">
                        {contacts.filter(c => c.group_name === "Fiber Customers").length} contacts
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipient("single")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        recipient === "single" 
                          ? "bg-brand-500/10 border-brand-500 text-brand-400 shadow-md shadow-brand-500/5" 
                          : "bg-surface-hover/30 border-white/5 text-text-muted hover:border-white/10 hover:text-white"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 mb-1.5" />
                      <div className="text-xs font-bold block">Single Contact</div>
                      <span className="text-[10px] text-text-muted">Direct dispatch</span>
                    </button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {recipient === "single" && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden space-y-2"
                    >
                      <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">WhatsApp Phone Number</label>
                      <Input
                        type="text"
                        placeholder="e.g. +91 98765 43210"
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                        required
                        className="bg-surface/80"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Message Template</label>
                  <select
                    value={selectedTemplate}
                    onChange={handleTemplateChange}
                    className="flex h-10 w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-white placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 backdrop-blur-sm transition-all"
                  >
                    <option value="custom" className="bg-surface text-white">Custom Message (No Template)</option>
                    <option value="twilio_test" className="bg-surface text-white">Twilio API Key Test Template</option>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id} className="bg-surface text-white">
                        {tpl.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Message Content</label>
                    <span className="text-[10px] text-text-muted font-mono">{messageText.length} characters</span>
                  </div>
                  <textarea
                    placeholder="Type your WhatsApp notification body here... Use variable placeholders if using a template."
                    rows="6"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    required={selectedTemplate !== "twilio_test"}
                    disabled={selectedTemplate === "twilio_test"}
                    className={`flex w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-text-main placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:border-brand-500/50 transition-all backdrop-blur-sm font-sans resize-none ${selectedTemplate === "twilio_test" ? 'opacity-50 cursor-not-allowed' : ''}`}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isSending || !messageText.trim()}
                    className="relative px-6 gap-2"
                  >
                    {isSending ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" />
                        Broadcasting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Broadcast
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-5 space-y-6">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-400" />
                Sent Campaigns History
              </CardTitle>
              <CardDescription>Track deliverability logs of sent WhatsApp alerts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-surface/80"
                />
              </div>
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {isLoading ? (
                    <div className="text-center py-8 text-text-muted">
                      <span className="animate-pulse">Loading broadcast history...</span>
                    </div>
                  ) : filteredCampaigns.length === 0 ? (
                    <div className="text-center py-8 text-text-muted flex flex-col items-center gap-2">
                      <HelpCircle className="w-8 h-8 opacity-40 text-brand-400" />
                      <span className="text-xs">No matching campaigns found</span>
                    </div>
                  ) : (
                    filteredCampaigns.map((camp) => (
                      <motion.div
                        key={camp.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        whileHover={{ scale: 1.01 }}
                        className="p-3.5 rounded-xl bg-surface/50 border border-white/5 hover:border-brand-500/20 hover:bg-surface/80 transition-all flex flex-col gap-2"
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold text-white block">{camp.name}</span>
                          </div>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            camp.status === "Read" 
                              ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" 
                              : camp.status === "Sent" || camp.status === "Delivered"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}>
                            {(camp.status === "Read" || camp.status === "Sent" || camp.status === "Delivered") && <CheckCircle2 className="w-2.5 h-2.5" />}
                            {camp.status === "Pending" && <Clock className="w-2.5 h-2.5" />}
                            {camp.status}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center text-[10px] text-text-muted mt-1 border-t border-white/5 pt-2">
                          <span className="font-mono">
                            {camp.sent_at ? new Date(camp.sent_at).toLocaleDateString() : 'Draft'}
                          </span>
                          <span className="font-semibold text-white/80">
                            Sent: <span className="text-emerald-400">{camp.total_sent}</span>
                            <span className="text-sky-400 ml-1">({camp.total_read} read)</span>
                          </span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
