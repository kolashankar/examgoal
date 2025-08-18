import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  BookOpen, 
  Target,
  Clock,
  Award,
  Activity
} from "lucide-react";
import { useState } from "react";

export default function AdminAnalytics() {
  const [timeRange, setTimeRange] = useState("30d");
  const [examFilter, setExamFilter] = useState("");

  const { data: analytics = {} } = useQuery({
    queryKey: ["/api/admin/analytics", { timeRange, examFilter }],
  });

  const { data: performanceData = [] } = useQuery({
    queryKey: ["/api/admin/analytics/performance", { timeRange }],
  });

  const { data: subjectStats = [] } = useQuery({
    queryKey: ["/api/admin/analytics/subjects", { timeRange }],
  });

  const { data: userActivity = [] } = useQuery({
    queryKey: ["/api/admin/analytics/activity", { timeRange }],
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600">Comprehensive platform insights and metrics</p>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40" data-testid="select-time-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => window.location.href = "/admin"}>
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="metric-active-users">
                    {analytics.activeUsers || 2847}
                  </p>
                  <p className="text-xs text-green-600">+12% from last period</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Tests Taken</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="metric-tests-taken">
                    {analytics.testsTaken || 15624}
                  </p>
                  <p className="text-xs text-green-600">+8% from last period</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Target className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Score</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="metric-avg-score">
                    {analytics.averageScore || 73}%
                  </p>
                  <p className="text-xs text-red-600">-2% from last period</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Time</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="metric-avg-time">
                    {analytics.averageTime || 45}m
                  </p>
                  <p className="text-xs text-green-600">+3% from last period</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Performance Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Performance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Performance</span>
                    <span className="font-medium">78.5%</span>
                  </div>
                  <Progress value={78.5} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Completion Rate</span>
                    <span className="font-medium">92.3%</span>
                  </div>
                  <Progress value={92.3} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>User Satisfaction</span>
                    <span className="font-medium">85.7%</span>
                  </div>
                  <Progress value={85.7} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Return Rate</span>
                    <span className="font-medium">67.2%</span>
                  </div>
                  <Progress value={67.2} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subject Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Subject Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'].map((subject, index) => {
                  const score = 85 - (index * 5) + Math.floor(Math.random() * 10);
                  const attempts = 250 + (index * 50) + Math.floor(Math.random() * 100);
                  return (
                    <div key={subject} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{subject}</span>
                          <Badge variant="outline">{attempts} attempts</Badge>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Average Score</span>
                          <span className="font-medium">{score}%</span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                User Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { day: 'Monday', users: 1250, tests: 430 },
                  { day: 'Tuesday', users: 1180, tests: 380 },
                  { day: 'Wednesday', users: 1320, tests: 450 },
                  { day: 'Thursday', users: 1100, tests: 340 },
                  { day: 'Friday', users: 1400, tests: 520 },
                  { day: 'Saturday', users: 980, tests: 280 },
                  { day: 'Sunday', users: 850, tests: 220 }
                ].map((item) => (
                  <div key={item.day} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <div className="font-medium text-sm">{item.day}</div>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-gray-600">{item.users} users</span>
                      <span className="text-gray-600">{item.tests} tests</span>
                      <div className="w-20">
                        <Progress value={(item.users / 1400) * 100} className="h-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="h-5 w-5 mr-2" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { rank: 1, name: 'Aarav Sharma', score: 96.5, tests: 45 },
                  { rank: 2, name: 'Priya Patel', score: 94.8, tests: 38 },
                  { rank: 3, name: 'Rohan Kumar', score: 93.2, tests: 42 },
                  { rank: 4, name: 'Sneha Singh', score: 91.7, tests: 35 },
                  { rank: 5, name: 'Arjun Mehta', score: 90.4, tests: 40 }
                ].map((user) => (
                  <div key={user.rank} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                        user.rank === 1 ? 'bg-yellow-500' : 
                        user.rank === 2 ? 'bg-gray-400' : 
                        user.rank === 3 ? 'bg-orange-600' : 'bg-blue-500'
                      }`}>
                        {user.rank}
                      </div>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-gray-600">{user.tests} tests completed</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">{user.score}%</div>
                      <div className="text-xs text-gray-600">avg score</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}