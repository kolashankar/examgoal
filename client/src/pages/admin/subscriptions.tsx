import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Plus, 
  CreditCard, 
  Users, 
  DollarSign, 
  Calendar,
  Check,
  X,
  Crown,
  Star
} from "lucide-react";

const subscriptionPlanSchema = z.object({
  name: z.string().min(1, "Plan name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  duration: z.number().min(1, "Duration must be at least 1 day"),
  features: z.array(z.string()).min(1, "At least one feature required"),
  stripePriceId: z.string().min(1, "Stripe Price ID is required"),
  isActive: z.boolean().default(true),
});

type SubscriptionPlanForm = z.infer<typeof subscriptionPlanSchema>;

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  features: string[];
  stripePriceId: string;
  isActive: boolean;
  subscriberCount: number;
  createdAt: string;
}

interface UserSubscription {
  id: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  plan: {
    id: string;
    name: string;
    price: number;
  };
  status: 'active' | 'inactive' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  stripeSubscriptionId: string;
  createdAt: string;
}

export default function AdminSubscriptions() {
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'plans' | 'subscriptions'>('plans');
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SubscriptionPlanForm>({
    resolver: zodResolver(subscriptionPlanSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration: 30,
      features: [""],
      stripePriceId: "",
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "features",
  });

  // Queries
  const { data: plans = [], isLoading: plansLoading } = useQuery({
    queryKey: ['/api/admin/subscription-plans'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/subscription-plans');
      return response.json();
    }
  });

  const { data: subscriptions = [], isLoading: subscriptionsLoading } = useQuery({
    queryKey: ['/api/admin/user-subscriptions', statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      
      const response = await apiRequest('GET', `/api/admin/user-subscriptions?${params}`);
      return response.json();
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/admin/subscription-stats'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/subscription-stats');
      return response.json();
    }
  });

  // Mutations
  const createPlanMutation = useMutation({
    mutationFn: async (data: SubscriptionPlanForm) => {
      return apiRequest('POST', '/api/admin/subscription-plans', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-plans'] });
      setIsCreatePlanOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Subscription plan created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create subscription plan",
        variant: "destructive",
      });
    }
  });

  const togglePlanMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest('PUT', `/api/admin/subscription-plans/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-plans'] });
      toast({
        title: "Success",
        description: "Plan status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update plan status",
        variant: "destructive",
      });
    }
  });

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      return apiRequest('POST', `/api/admin/subscriptions/${subscriptionId}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/user-subscriptions'] });
      toast({
        title: "Success",
        description: "Subscription cancelled successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to cancel subscription",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: SubscriptionPlanForm) => {
    createPlanMutation.mutate(data);
  };

  if (plansLoading && subscriptionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="admin-subscriptions-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="page-title">Subscription Management</h1>
          <p className="text-muted-foreground" data-testid="page-description">
            Manage subscription plans and user subscriptions
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isCreatePlanOpen} onOpenChange={setIsCreatePlanOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-create-plan">
                <Plus className="h-4 w-4" />
                Create Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create Subscription Plan</DialogTitle>
                <DialogDescription>
                  Create a new subscription plan for students
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Plan Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Premium Plan" {...field} data-testid="input-plan-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Brief description of the plan"
                            {...field}
                            data-testid="textarea-plan-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (in cents)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="1999" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-plan-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration (days)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="30" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-plan-duration"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="stripePriceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stripe Price ID</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="price_xxxxxxxxxxxxxxxx" 
                            {...field}
                            data-testid="input-stripe-price-id"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <FormLabel>Features</FormLabel>
                    <div className="space-y-2 mt-2">
                      {fields.map((field, index) => (
                        <div key={field.id} className="flex items-center gap-2">
                          <Input
                            {...form.register(`features.${index}`)}
                            placeholder={`Feature ${index + 1}`}
                            data-testid={`input-feature-${index}`}
                          />
                          {fields.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => remove(index)}
                              data-testid={`button-remove-feature-${index}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => append("")}
                        className="w-full"
                        data-testid="button-add-feature"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Feature
                      </Button>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Active Status</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Make this plan available for purchase
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-plan-active"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button 
                      type="submit" 
                      disabled={createPlanMutation.isPending}
                      data-testid="button-submit-plan"
                    >
                      {createPlanMutation.isPending ? "Creating..." : "Create Plan"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-revenue">
                ${(stats.totalRevenue / 100).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-active-subscriptions">
                {stats.activeSubscriptions}
              </div>
              <p className="text-xs text-muted-foreground">
                +8% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-mrr">
                ${(stats.monthlyRecurringRevenue / 100).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                +15% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-churn-rate">
                {stats.churnRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                -2% from last month
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-1 rounded-lg bg-muted p-1">
        <button
          onClick={() => setSelectedTab('plans')}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            selectedTab === 'plans'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          data-testid="tab-plans"
        >
          Subscription Plans
        </button>
        <button
          onClick={() => setSelectedTab('subscriptions')}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            selectedTab === 'subscriptions'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          data-testid="tab-subscriptions"
        >
          User Subscriptions
        </button>
      </div>

      {selectedTab === 'plans' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan: SubscriptionPlan) => (
            <Card key={plan.id} className="relative" data-testid={`plan-card-${plan.id}`}>
              {plan.name.toLowerCase().includes('premium') && (
                <div className="absolute -top-2 -right-2">
                  <Badge variant="secondary" className="gap-1">
                    <Crown className="h-3 w-3" />
                    Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg" data-testid={`text-plan-name-${plan.id}`}>
                    {plan.name}
                  </CardTitle>
                  <Switch
                    checked={plan.isActive}
                    onCheckedChange={(checked) => 
                      togglePlanMutation.mutate({ id: plan.id, isActive: checked })
                    }
                    data-testid={`switch-plan-status-${plan.id}`}
                  />
                </div>
                <CardDescription data-testid={`text-plan-description-${plan.id}`}>
                  {plan.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold" data-testid={`text-plan-price-${plan.id}`}>
                      ${(plan.price / 100).toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      per {plan.duration} days
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2" data-testid={`plan-feature-${plan.id}-${index}`}>
                        <Check className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subscribers:</span>
                      <span className="font-medium" data-testid={`text-plan-subscribers-${plan.id}`}>
                        {plan.subscriberCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant={plan.isActive ? "default" : "secondary"}>
                        {plan.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>User Subscriptions</CardTitle>
                <CardDescription>
                  Manage individual user subscriptions
                </CardDescription>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscriptions.map((subscription: UserSubscription) => (
                    <TableRow key={subscription.id} data-testid={`subscription-row-${subscription.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium" data-testid={`text-subscription-user-${subscription.id}`}>
                            {subscription.user.firstName} {subscription.user.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {subscription.user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium" data-testid={`text-subscription-plan-${subscription.id}`}>
                            {subscription.plan.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ${(subscription.plan.price / 100).toFixed(2)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            subscription.status === 'active' ? 'default' :
                            subscription.status === 'expired' ? 'destructive' : 'secondary'
                          }
                          data-testid={`badge-subscription-status-${subscription.id}`}
                        >
                          {subscription.status}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-subscription-start-${subscription.id}`}>
                        {new Date(subscription.startDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell data-testid={`text-subscription-end-${subscription.id}`}>
                        {new Date(subscription.endDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {subscription.status === 'active' && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => cancelSubscriptionMutation.mutate(subscription.id)}
                            data-testid={`button-cancel-subscription-${subscription.id}`}
                          >
                            Cancel
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {subscriptions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground" data-testid="no-subscriptions-message">
                No subscriptions found
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}