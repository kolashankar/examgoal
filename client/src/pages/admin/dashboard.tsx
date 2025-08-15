import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Users, 
  FileQuestion, 
  CreditCard, 
  TrendingUp,
  UserPlus,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

export default function AdminDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin'),
    retry: false,
  });

  if (authLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'super_admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
            <p className="text-slate-600 mb-4">You don't have permission to access the admin panel.</p>
            <Button onClick={() => window.location.href = "/"}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">Overview of platform statistics and activity</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Users</p>
                  <p className="text-3xl font-bold text-primary" data-testid="text-total-users">
                    {stats?.totalUsers?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-green-600 mt-1">↗ +12% from last month</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Questions</p>
                  <p className="text-3xl font-bold text-secondary" data-testid="text-total-questions">
                    {stats?.totalQuestions?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-green-600 mt-1">↗ +5% from last month</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <FileQuestion className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Active Subscriptions</p>
                  <p className="text-3xl font-bold text-warning" data-testid="text-active-subscriptions">
                    {stats?.activeSubscriptions?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-green-600 mt-1">↗ +8% from last month</p>
                </div>
                <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Monthly Revenue</p>
                  <p className="text-3xl font-bold text-slate-700" data-testid="text-monthly-revenue">
                    ₹{stats?.monthlyRevenue?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-green-600 mt-1">↗ +15% from last month</p>
                </div>
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-slate-700" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-900">New user registration</div>
                  <div className="text-sm text-slate-600">rahul.sharma@email.com</div>
                </div>
                <div className="text-sm text-slate-500">2m ago</div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-900">Quiz completed</div>
                  <div className="text-sm text-slate-600">JEE Main Mock Test by priya.singh</div>
                </div>
                <div className="text-sm text-slate-500">5m ago</div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-warning" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-900">New subscription</div>
                  <div className="text-sm text-slate-600">Premium Plan - ₹1,999</div>
                </div>
                <div className="text-sm text-slate-500">8m ago</div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Button 
                className="justify-start h-auto p-4"
                onClick={() => window.location.href = "/admin/questions"}
                data-testid="button-add-question"
              >
                <div className="text-left">
                  <div className="font-semibold">Add New Question</div>
                  <div className="text-sm opacity-90">Create question with options</div>
                </div>
              </Button>
              
              <Button 
                variant="outline"
                className="justify-start h-auto p-4"
                data-testid="button-bulk-import"
              >
                <div className="text-left">
                  <div className="font-semibold">Bulk Import</div>
                  <div className="text-sm text-slate-600">Upload questions from CSV</div>
                </div>
              </Button>
              
              <Button 
                variant="outline"
                className="justify-start h-auto p-4"
                data-testid="button-view-reports"
              >
                <div className="text-left">
                  <div className="font-semibold">View Reports</div>
                  <div className="text-sm text-slate-600">Analytics and insights</div>
                </div>
              </Button>
              
              <Button 
                variant="outline"
                className="justify-start h-auto p-4"
                onClick={() => window.location.href = "/admin/users"}
                data-testid="button-manage-users"
              >
                <div className="text-left">
                  <div className="font-semibold">Manage Users</div>
                  <div className="text-sm text-slate-600">User administration</div>
                </div>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
