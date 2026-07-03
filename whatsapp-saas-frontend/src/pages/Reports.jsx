import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { BarChart3, TrendingUp, Download, HelpCircle } from "lucide-react";
import { Button } from "../components/ui/Button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getCampaigns } from "../api/api";

export function Reports() {
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const data = await getCampaigns();
      setCampaigns(data);
    } catch (error) {
      console.error("Failed to load campaigns for reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalSent = campaigns.reduce((acc, c) => acc + (c.total_sent || 0), 0);
  const totalDelivered = campaigns.reduce((acc, c) => acc + (c.total_delivered || 0), 0);
  const totalRead = campaigns.reduce((acc, c) => acc + (c.total_read || 0), 0);
  const totalFailed = campaigns.reduce((acc, c) => acc + Math.max(0, (c.total_sent || 0) - (c.total_delivered || 0)), 0);

  const deliveredPct = totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 100;
  const readPct = totalSent > 0 ? Math.round((totalRead / totalSent) * 100) : 0;
  const failedPct = totalSent > 0 ? Math.round((totalFailed / totalSent) * 100) : 0;

  const chartData = campaigns
    .slice(0, 10)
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
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-text-muted">Detailed insights into your campaign performance.</p>
        </div>
        <Button variant="outline" className="shrink-0">
          <Download className="w-4 h-4 mr-2" />
          Export Data
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-text-muted">
          <span className="animate-pulse">Aggregating live telemetry...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-400" />
                Campaign Performance Over Time
              </CardTitle>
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
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-400" />
                Delivery Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-muted">Delivered</span>
                    <span className="font-medium text-green-400">{deliveredPct}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-hover rounded-full overflow-hidden">
                    <div className="h-full bg-green-400" style={{ width: `${deliveredPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-muted">Read Rate</span>
                    <span className="font-medium text-brand-400">{readPct}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-hover rounded-full overflow-hidden">
                    <div className="h-full bg-brand-400" style={{ width: `${readPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-muted">Failed</span>
                    <span className="font-medium text-red-400">{failedPct}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-hover rounded-full overflow-hidden">
                    <div className="h-full bg-red-400" style={{ width: `${failedPct}%` }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
