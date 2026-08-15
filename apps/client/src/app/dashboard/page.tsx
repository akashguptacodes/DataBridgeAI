"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { MessageSquare, FileText, Activity, Users } from "lucide-react";

type DashboardStats = {
  conversations: number;
  documents: number;
  messages: number;
  activeAgents: number;
};

type RecentActivity = {
  id: string;
  role: string;
  content: string;
  createdAt: string;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await apiFetch("/dashboard/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setActivity(data.recentActivity);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const statCards = [
    { title: "Total Conversations", value: stats?.conversations || 0, icon: MessageSquare, color: "text-blue-500 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { title: "Total Documents", value: stats?.documents || 0, icon: FileText, color: "text-indigo-500 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-900/20" },
    { title: "Active Users", value: stats?.activeAgents || 0, icon: Users, color: "text-orange-500 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/20" },
  ];

  return (
    <PageContainer>
      <PageHeader 
        title="Dashboard" 
        description="Overview of your data and insights." 
      />
      
      <div className="grid gap-6 md:grid-cols-3">
        {loading
          ? [1, 2, 3].map((i) => (
              <Card key={i} className="border-border shadow-sm bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    <Skeleton className="h-4 w-20" />
                  </CardTitle>
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-24 mb-1" />
                </CardContent>
              </Card>
            ))
          : statCards.map((stat, i) => (
              <Card key={i} className="border-border shadow-sm hover:shadow-md transition-shadow bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="col-span-4 border-border shadow-sm bg-card">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Activity Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2 flex items-center justify-center h-[250px]">
            {loading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
                <Activity className="h-12 w-12 text-muted" />
                <p>Detailed chart view coming soon</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="col-span-3 border-border shadow-sm bg-card">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="ml-4 space-y-2">
                      <Skeleton className="h-4 w-[150px]" />
                      <Skeleton className="h-3 w-[100px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">No recent activity found.</div>
            ) : (
              <div className="space-y-6">
                {activity.map((msg) => (
                  <div key={msg.id} className="flex items-start space-x-4">
                    <div className={`mt-0.5 p-2 rounded-full ${msg.role === 'ASSISTANT' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <div className="space-y-1 overflow-hidden">
                      <p className="text-sm font-medium text-foreground leading-none">
                        {msg.role === 'ASSISTANT' ? 'AI Assistant' : 'User'}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {msg.content}
                      </p>
                      <p className="text-xs text-muted-foreground/70">
                        {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
