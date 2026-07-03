import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  UserPlus, 
  Search, 
  Trash2, 
  Send, 
  Check, 
  AlertCircle, 
  Filter, 
  Sparkles, 
  UserCheck,
  Edit2,
  X
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { getContacts, getGroups, addContact, deleteContact, updateContact } from "../api/api";

export function Contacts() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("All");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newGroup, setNewGroup] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const [editingContact, setEditingContact] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editGroup, setEditGroup] = useState("");
  const [editStatus, setEditStatus] = useState("Active");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [contactsData, groupsData] = await Promise.all([
        getContacts(),
        getGroups()
      ]);
      
      setContacts(contactsData);
      setGroups(groupsData);
      if (groupsData.length > 0) {
        setNewGroup(groupsData[0].id.toString());
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newGroup) return;

    try {
      const newContact = await addContact({
        name: newName,
        phone_number: newPhone.startsWith("+") ? newPhone : `+91 ${newPhone}`,
        group: parseInt(newGroup),
        status: "Active"
      });

      setContacts([newContact, ...contacts]);
      setNewName("");
      setNewPhone("");
      setToastMessage(`Contact "${newName}" added successfully!`);
      setToastType("success");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      setToastMessage("A contact with this phone number already exists!");
      setToastType("error");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleDeleteContact = async (id, name) => {
    try {
      await deleteContact(id);
      setContacts(contacts.filter(c => c.id !== id));
      setToastMessage(`Removed contact "${name}" from directory.`);
      setToastType("delete");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartEdit = (contact) => {
    setEditingContact(contact);
    setEditName(contact.name);
    setEditPhone(contact.phone_number);
    setEditGroup(contact.group ? contact.group.toString() : "");
    setEditStatus(contact.status);
  };

  const handleUpdateContact = async (e) => {
    e.preventDefault();
    if (!editingContact) return;

    try {
      const updated = await updateContact(editingContact.id, {
        name: editName,
        phone_number: editPhone,
        group: editGroup ? parseInt(editGroup) : null,
        status: editStatus
      });

      setContacts(contacts.map(c => c.id === editingContact.id ? updated : c));
      setEditingContact(null);
      setToastMessage(`Subscriber "${editName}" updated successfully!`);
      setToastType("success");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      setToastMessage("Failed to update contact. Check number formatting.");
      setToastType("error");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleQuickSend = (name, phone) => {
    const encodedName = encodeURIComponent(name);
    const encodedPhone = encodeURIComponent(phone);
    navigate(`/dashboard/messages?phone=${encodedPhone}&name=${encodedName}`);
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.phone_number.includes(searchQuery);
    
    const matchesGroup = 
      selectedGroupFilter === "All" || 
      contact.group_name === selectedGroupFilter;

    return matchesSearch && matchesGroup;
  });

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-20 right-4 sm:right-8 z-50 p-4 rounded-xl border backdrop-blur-xl shadow-xl shadow-black/10 flex items-center gap-3 ${
              toastType === "success" 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                : toastType === "error"
                ? "bg-rose-500/10 border-rose-500/20 text-rose-400"
                : "bg-amber-500/10 border-amber-500/20 text-amber-400"
            }`}
          >
            {toastType === "success" && <UserCheck className="w-5 h-5 shrink-0" />}
            {toastType === "error" && <AlertCircle className="w-5 h-5 shrink-0" />}
            {toastType === "delete" && <Trash2 className="w-5 h-5 shrink-0" />}
            <div className="text-sm font-semibold">{toastMessage}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contacts Directory</h1>
        <p className="text-text-muted">Organize client databases, manage notifications categories, and launch direct messages.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-400" />
                Add Contact
              </CardTitle>
              <CardDescription>Add a new contact to your alerting subscriber base.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddContact} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Full Name</label>
                  <Input 
                    type="text" 
                    placeholder="Enter name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">WhatsApp Number</label>
                  <Input 
                    type="text" 
                    placeholder="e.g. 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Contact Group</label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-white placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 backdrop-blur-sm transition-all"
                  >
                    {groups.map((g) => (
                      <option key={g.id} value={g.id} className="bg-surface text-white">
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Button type="submit" className="w-full gap-2 mt-2">
                  <UserPlus className="w-4 h-4" />
                  Add Subscriber
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-8 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand-400" />
                    Subscriber Database
                  </CardTitle>
                  <CardDescription>View, search, and manage registered client contacts.</CardDescription>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input 
                    type="text" 
                    placeholder="Search name or phone..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-surface/80"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-white/5 mt-4">
                <span className="text-xs font-semibold text-text-muted mr-1.5 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  Group:
                </span>
                <button
                  onClick={() => setSelectedGroupFilter("All")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    selectedGroupFilter === "All"
                      ? "bg-brand-500/10 text-brand-400 border border-brand-500/30"
                      : "bg-surface-hover/30 border border-transparent text-text-muted hover:text-white"
                  }`}
                >
                  All ({contacts.length})
                </button>
                {groups.map((g) => {
                  const count = contacts.filter(c => c.group_name === g.name).length;
                  return (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGroupFilter(g.name)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        selectedGroupFilter === g.name
                          ? "bg-brand-500/10 text-brand-400 border border-brand-500/30"
                          : "bg-surface-hover/30 border border-transparent text-text-muted hover:text-white"
                      }`}
                    >
                      {g.name} ({count})
                    </button>
                  );
                })}
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-surface/30">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-text-muted text-xs uppercase tracking-wider bg-surface/75">
                      <th className="p-4 font-bold">Subscriber</th>
                      <th className="p-4 font-bold">WhatsApp Number</th>
                      <th className="p-4 font-bold">Group Tag</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {isLoading ? (
                        <tr>
                          <td colSpan="5" className="p-8 text-center text-text-muted text-sm">
                            <span className="animate-pulse">Loading contacts from database...</span>
                          </td>
                        </tr>
                      ) : filteredContacts.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="p-8 text-center text-text-muted text-sm">
                            No matching contacts found in this group.
                          </td>
                        </tr>
                      ) : (
                        filteredContacts.map((contact) => (
                          <motion.tr 
                            key={contact.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="border-b border-white/5 hover:bg-white/5 transition-all text-sm group"
                          >
                            <td className="p-4 font-semibold text-white">
                              {contact.name}
                            </td>
                            <td className="p-4 font-mono text-text-muted">
                              {contact.phone_number}
                            </td>
                            <td className="p-4">
                              <span className="inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-brand-400">
                                {contact.group_name || 'Unassigned'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${contact.status === 'Active' ? 'text-emerald-400' : 'text-gray-400'}`}>
                                <span className={`w-2 h-2 rounded-full ${contact.status === 'Active' ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'}`} />
                                {contact.status}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleQuickSend(contact.name, contact.phone_number)}
                                  className="h-8 w-8 text-brand-400 hover:text-white"
                                  title="Send Instant Broadcast Alert"
                                >
                                  <Send className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleStartEdit(contact)}
                                  className="h-8 w-8 text-indigo-400 hover:text-white hover:bg-indigo-500/10"
                                  title="Edit Contact"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteContact(contact.id, contact.name)}
                                  className="h-8 w-8 text-text-muted hover:text-red-400 hover:bg-red-500/10"
                                  title="Remove Contact"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AnimatePresence>
        {editingContact && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-surface/90 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-brand-400" />
                  Edit Subscriber
                </h3>
                <button
                  onClick={() => setEditingContact(null)}
                  className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/5 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateContact} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Full Name</label>
                  <Input 
                    type="text" 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">WhatsApp Number</label>
                  <Input 
                    type="text" 
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Contact Group</label>
                  <select
                    value={editGroup}
                    onChange={(e) => setEditGroup(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-white placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 backdrop-blur-sm transition-all"
                  >
                    <option value="" className="bg-surface text-white">Unassigned</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id} className="bg-surface text-white">
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Subscriber Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-white/10 bg-surface/50 px-3 py-2 text-sm text-white placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 backdrop-blur-sm transition-all"
                  >
                    <option value="Active" className="bg-surface text-white">Active</option>
                    <option value="Inactive" className="bg-surface text-white">Inactive</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setEditingContact(null)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
