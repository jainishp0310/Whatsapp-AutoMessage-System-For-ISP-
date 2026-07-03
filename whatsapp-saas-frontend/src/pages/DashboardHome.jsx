import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { MessageSquare, Users, Send, TrendingUp, Settings, Phone } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getContacts, getCampaigns } from "../api/api";

export function DashboardHome() {
  const [contacts, setContacts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [contactsData, campaignsData] = await Promise.all([
        getContacts(),
        getCampaigns()
      ]);
      setContacts(contactsData);
      setCampaigns(campaignsData);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalSent = campaigns.reduce((sum, c) => sum + (c.total_sent || 0), 0);
  const totalRead = campaigns.reduce((sum, c) => sum + (c.total_read || 0), 0);
  const activeContacts = contacts.filter(c => c.status === "Active").length;
  
  const responseRate = totalSent > 0 
    ? ((totalRead / totalSent) * 100).toFixed(1) 
    : "0.0";

  const stats = [
    { label: "Total Messages Sent", value: totalSent.toLocaleString(), change: "+100%", icon: Send },
    { label: "Active Contacts", value: activeContacts.toLocaleString(), change: "Live", icon: Users },
    { label: "Response Rate", value: `${responseRate}%`, change: "Dynamic", icon: MessageSquare },
    { label: "Total Campaigns Launched", value: campaigns.length.toString(), change: "Active", icon: TrendingUp },
  ];

  const chartData = campaigns
    .slice(0, 7)
    .reverse()
    .map(c => ({
      name: c.sent_at ? new Date(c.sent_at).toLocaleDateString([], { weekday: 'short' }) : 'Draft',
      messages: c.total_sent
    }));

  const performanceData = chartData.length > 0 ? chartData : [
    { name: "Mon", messages: 0 },
    { name: "Tue", messages: 0 },
    { name: "Wed", messages: 0 },
    { name: "Thu", messages: 0 },
    { name: "Fri", messages: 0 },
    { name: "Sat", messages: 0 },
    { name: "Sun", messages: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-text-muted">Welcome back! Here's what's happening with your campaigns today.</p>
        </div>
        <Link to="/dashboard/messages" className="shrink-0">
          <Button>
            <Send className="w-4 h-4 mr-2" />
            New Campaign
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="h-24" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-text-muted">
                    {stat.label}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-brand-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-brand-400 mt-1">
                    {stat.change} (PostgreSQL Database)
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Campaigns Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#a1a1aa" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#a1a1aa" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fafafa' }}
                    itemStyle={{ color: '#22d3ee' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="messages" 
                    stroke="#06b6d4" 
                    strokeWidth={3}
                    dot={{ fill: '#06b6d4', strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link to="/dashboard/contacts" className="block w-full">
              <Button variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 mr-2 text-brand-400" />
                Import Contacts
              </Button>
            </Link>
            <Link to="/dashboard/messages" className="block w-full">
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="w-4 h-4 mr-2 text-brand-400" />
                Manage Templates
              </Button>
            </Link>
            <Link to="/dashboard/settings" className="block w-full">
              <Button variant="outline" className="w-full justify-start">
                <Phone className="w-4 h-4 mr-2 text-brand-400" />
                Connect Device
              </Button>
            </Link>
            <Link to="/dashboard/settings" className="block w-full">
              <Button variant="outline" className="w-full justify-start">
                <Settings className="w-4 h-4 mr-2 text-brand-400" />
                Settings
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
