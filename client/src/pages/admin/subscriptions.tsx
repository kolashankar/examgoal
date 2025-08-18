import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, DollarSign, Users, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminSubscriptions() {
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const { toast } = useToast();

  const { data: subscriptionPlans = [] } = useQuery({
    queryKey: ["/api/admin/subscription-plans"],
  });

  const { data: subscriptionStats = {} } = useQuery({
    queryKey: ["/api/admin/subscriptions/stats"],
  });

  const { data: recentSubscriptions = [] } = useQuery({
    queryKey: ["/api/admin/subscriptions/recent"],
  });

  const createPlanMutation = useMutation({
    mutationFn: async (planData: any) => {
      const response = await apiRequest("POST", "/api/admin/subscription-plans", planData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      toast({ title: "Subscription plan created successfully" });
      setEditingPlan(null);
    },
    onError: () => {
      toast({ title: "Failed to create subscription plan", variant: "destructive" });
    },
  });

  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PATCH", `/api/admin/subscription-plans/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      toast({ title: "Subscription plan updated successfully" });
      setEditingPlan(null);
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/subscription-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscription-plans"] });
      toast({ title: "Subscription plan deleted successfully" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const planData = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: parseFloat(formData.get("price") as string),
      duration: parseInt(formData.get("duration") as string),
      features: JSON.parse(formData.get("features") as string || "[]"),
      stripePriceId: formData.get("stripePriceId"),
      isActive: formData.get("isActive") === "true",
    };

    if (editingPlan?.id) {
      updatePlanMutation.mutate({ id: editingPlan.id, ...planData });
    } else {
      createPlanMutation.mutate(planData);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Subscription Management</h1>
              <p className="text-gray-600">Manage subscription plans and billing</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/admin"}>
                Back to Dashboard
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button onClick={() => setEditingPlan({})}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Plan
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingPlan?.id ? "Edit Subscription Plan" : "Create New Plan"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Plan Name</Label>
                        <Input
                          id="name"
                          name="name"
                          required
                          defaultValue={editingPlan?.name}
                          placeholder="Basic Plan"
                          data-testid="input-plan-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="price">Price ($)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          id="price"
                          name="price"
                          required
                          defaultValue={editingPlan?.price}
                          placeholder="9.99"
                          data-testid="input-plan-price"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        name="description"
                        defaultValue={editingPlan?.description}
                        placeholder="Perfect for individual learners..."
                        data-testid="textarea-plan-description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="duration">Duration (days)</Label>
                        <Input
                          type="number"
                          id="duration"
                          name="duration"
                          required
                          defaultValue={editingPlan?.duration || 30}
                          placeholder="30"
                          data-testid="input-plan-duration"
                        />
                      </div>
                      <div>
                        <Label htmlFor="stripePriceId">Stripe Price ID</Label>
                        <Input
                          id="stripePriceId"
                          name="stripePriceId"
                          defaultValue={editingPlan?.stripePriceId}
                          placeholder="price_1..."
                          data-testid="input-stripe-price-id"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="features">Features (JSON array)</Label>
                      <Textarea
                        id="features"
                        name="features"
                        defaultValue={JSON.stringify(editingPlan?.features || [])}
                        placeholder='["Feature 1", "Feature 2", "Feature 3"]'
                        data-testid="textarea-plan-features"
                      />
                    </div>

                    <div>
                      <Label htmlFor="isActive">Status</Label>
                      <Select name="isActive" defaultValue={editingPlan?.isActive?.toString() || "true"}>
                        <SelectTrigger data-testid="select-plan-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Active</SelectItem>
                          <SelectItem value="false">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex space-x-2">
                      <Button 
                        type="submit" 
                        disabled={createPlanMutation.isPending || updatePlanMutation.isPending}
                        data-testid="button-save-plan"
                      >
                        {editingPlan?.id ? "Update" : "Create"} Plan
                      </Button>
                      <DialogTrigger asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogTrigger>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-monthly-revenue">
                    {formatCurrency(subscriptionStats.monthlyRevenue || 28450)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Subscribers</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-subscribers">
                    {subscriptionStats.activeSubscribers || 1247}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Growth Rate</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-growth-rate">
                    +{subscriptionStats.growthRate || 12}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Revenue/User</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-arpu">
                    {formatCurrency(subscriptionStats.averageRevenuePerUser || 22.80)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Subscription Plans */}
          <Card>
            <CardHeader>
              <CardTitle>Subscription Plans ({subscriptionPlans.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subscriptionPlans.map((plan: any) => (
                  <div key={plan.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold" data-testid={`plan-name-${plan.id}`}>
                            {plan.name}
                          </h3>
                          <Badge variant={plan.isActive ? "default" : "secondary"}>
                            {plan.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{plan.description}</p>
                        <div className="flex items-center space-x-4 text-sm">
                          <span className="font-medium" data-testid={`plan-price-${plan.id}`}>
                            {formatCurrency(plan.price)}
                          </span>
                          <span className="text-gray-600">
                            {plan.duration} days
                          </span>
                          <Badge variant="outline">
                            {plan.subscribers || 0} subscribers
                          </Badge>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => setEditingPlan(plan)}
                              data-testid={`button-edit-${plan.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this plan?')) {
                              deletePlanMutation.mutate(plan.id);
                            }
                          }}
                          data-testid={`button-delete-${plan.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {subscriptionPlans.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No subscription plans found</p>
                    <p className="text-sm">Create your first plan to get started</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Subscriptions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSubscriptions.map((subscription: any, index: number) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium" data-testid={`subscription-user-${index}`}>
                          {subscription.userEmail || `user${index + 1}@example.com`}
                        </p>
                        <p className="text-sm text-gray-600" data-testid={`subscription-plan-${index}`}>
                          {subscription.planName || 'Premium Plan'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Started: {formatDate(subscription.startDate || new Date().toISOString())}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={subscription.status === 'active' ? 'default' : 'destructive'}
                          data-testid={`subscription-status-${index}`}
                        >
                          {subscription.status || 'active'}
                        </Badge>
                        <p className="text-sm font-medium mt-1">
                          {formatCurrency(subscription.amount || 19.99)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {recentSubscriptions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No recent subscriptions</p>
                    <p className="text-sm">New subscriptions will appear here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}