import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle, 
  Star, 
  Crown, 
  Zap,
  ArrowRight,
  Users,
  BookOpen,
  Clock,
  Target
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Subscribe() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const { data: subscriptionPlans = [] } = useQuery({
    queryKey: ["/api/subscription-plans"],
  });

  const { data: userSubscription } = useQuery({
    queryKey: ["/api/user/subscription"],
    enabled: !!user,
  });

  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest("POST", "/api/subscribe", { planId });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        toast({ title: "Subscription activated successfully!" });
      }
    },
    onError: () => {
      toast({ title: "Failed to process subscription", variant: "destructive" });
    },
  });

  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: 0,
      duration: "Forever",
      description: "Perfect for getting started",
      features: [
        "Access to 500+ practice questions",
        "5 mock tests per month",
        "Basic performance analytics",
        "Community support"
      ],
      popular: false,
      color: "border-gray-200",
      buttonColor: "default"
    },
    {
      id: "premium",
      name: "Premium",
      price: 299,
      duration: "month",
      description: "Most popular choice for serious students",
      features: [
        "Access to 10,000+ practice questions",
        "Unlimited mock tests",
        "Advanced performance analytics",
        "Detailed explanations for all questions",
        "Priority support",
        "Progress tracking & insights",
        "Bookmark questions"
      ],
      popular: true,
      color: "border-primary ring-2 ring-primary",
      buttonColor: "default"
    },
    {
      id: "pro",
      name: "Pro",
      price: 499,
      duration: "month",
      description: "Everything you need to excel",
      features: [
        "Everything in Premium",
        "AI-powered study recommendations",
        "1-on-1 doubt solving sessions",
        "Custom study plans",
        "Advanced analytics & reporting",
        "WhatsApp support",
        "Exam-specific preparation tracks",
        "Previous year papers access"
      ],
      popular: false,
      color: "border-purple-200",
      buttonColor: "secondary"
    }
  ];

  const testimonials = [
    {
      name: "Rahul Sharma",
      exam: "JEE Main 2024",
      score: "AIR 156",
      comment: "Premium plan helped me practice extensively. The analytics showed exactly where to improve!",
      plan: "Premium"
    },
    {
      name: "Priya Singh",
      exam: "NEET 2024",
      score: "AIR 892",
      comment: "Pro plan's AI recommendations were game-changing. Focused my preparation perfectly.",
      plan: "Pro"
    },
    {
      name: "Arjun Patel",
      exam: "JEE Advanced 2024",
      score: "AIR 245",
      comment: "The unlimited mock tests in Premium gave me the confidence I needed.",
      plan: "Premium"
    }
  ];

  const handleSubscribe = (planId: string) => {
    if (!user) {
      window.location.href = "/api/login";
      return;
    }
    subscribeMutation.mutate(planId);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">E</span>
              </div>
              <span className="text-2xl font-bold text-primary">ExamGOAL</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/"}>
                Back to Home
              </Button>
              {user && (
                <Button variant="outline" onClick={() => window.location.href = "/home"}>
                  Dashboard
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Choose Your <span className="text-primary">Success Plan</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of successful students who achieved their exam goals with ExamGOAL
          </p>
          {userSubscription && (
            <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full mb-6">
              <CheckCircle className="h-4 w-4 mr-2" />
              Current Plan: {userSubscription.planName}
            </div>
          )}
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`relative ${plan.color} ${plan.popular ? 'scale-105 shadow-xl' : 'hover:shadow-lg'} transition-all duration-200`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-white px-4 py-1">
                      <Star className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="mb-4">
                    {plan.id === 'basic' && <Users className="h-8 w-8 mx-auto text-gray-600" />}
                    {plan.id === 'premium' && <Crown className="h-8 w-8 mx-auto text-primary" />}
                    {plan.id === 'pro' && <Zap className="h-8 w-8 mx-auto text-purple-600" />}
                  </div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <p className="text-gray-600 text-sm">{plan.description}</p>
                  <div className="mt-4">
                    {plan.price === 0 ? (
                      <div className="text-4xl font-bold text-gray-900">Free</div>
                    ) : (
                      <>
                        <div className="text-4xl font-bold text-gray-900">
                          {formatPrice(plan.price)}
                        </div>
                        <div className="text-gray-600">per {plan.duration}</div>
                      </>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <Button 
                    className="w-full mb-6" 
                    variant={plan.buttonColor === 'default' ? 'default' : 'secondary'}
                    size="lg"
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={subscribeMutation.isPending}
                    data-testid={`button-subscribe-${plan.id}`}
                  >
                    {plan.price === 0 ? 'Get Started' : 'Choose Plan'}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                  
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Comparison */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Students Choose ExamGOAL
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive features to maximize your exam success
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="p-8">
                <BookOpen className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Extensive Question Bank</h3>
                <p className="text-gray-600">
                  Access to 10,000+ carefully curated questions covering all major competitive exams
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="p-8">
                <Clock className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Real Exam Environment</h3>
                <p className="text-gray-600">
                  Practice with timed mock tests that simulate actual exam conditions
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="p-8">
                <Target className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Performance Analytics</h3>
                <p className="text-gray-600">
                  Detailed insights and analytics to track your progress and identify weak areas
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600">
              Real results from real students
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Badge variant="outline">{testimonial.plan}</Badge>
                    <Badge variant="secondary" className="ml-2">{testimonial.score}</Badge>
                  </div>
                  <p className="text-gray-700 mb-4 italic">"{testimonial.comment}"</p>
                  <div className="border-t pt-4">
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.exam}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
          </div>
          
          <div className="space-y-6">
            {[
              {
                question: "Can I cancel my subscription anytime?",
                answer: "Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your current billing period."
              },
              {
                question: "What payment methods do you accept?",
                answer: "We accept all major credit/debit cards, UPI, net banking, and digital wallets through our secure payment partner Stripe."
              },
              {
                question: "Do you offer refunds?",
                answer: "We offer a 7-day money-back guarantee if you're not satisfied with your subscription."
              },
              {
                question: "Can I upgrade or downgrade my plan?",
                answer: "Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle."
              }
            ].map((faq, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-lg mb-2">{faq.question}</h4>
                  <p className="text-gray-600">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Start Your Success Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of students who are already preparing with ExamGOAL
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={() => handleSubscribe('premium')}
            className="mr-4"
          >
            Start with Premium
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="text-white border-white hover:bg-white hover:text-primary"
            onClick={() => handleSubscribe('basic')}
          >
            Try Free Plan
          </Button>
        </div>
      </section>
    </div>
  );
}