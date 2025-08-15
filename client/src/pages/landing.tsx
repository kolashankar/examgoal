import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  Clock, 
  BarChart3, 
  BookOpen, 
  Smartphone, 
  Users, 
  CreditCard,
  CheckCircle,
  Menu,
  X
} from "lucide-react";

export default function Landing() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    window.location.href = "/api/login";
  };

  const handleSignIn = () => {
    window.location.href = "/api/login";
  };

  const handleGoogleAuth = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      {/* Navigation Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">EG</span>
                </div>
                <span className="text-xl font-bold text-slate-900">ExamGOAL</span>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-slate-600 hover:text-primary transition-colors">Features</a>
              <a href="#pricing" className="text-slate-600 hover:text-primary transition-colors">Pricing</a>
              <a href="#about" className="text-slate-600 hover:text-primary transition-colors">About</a>
            </nav>

            <div className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" onClick={handleSignIn} data-testid="button-signin">
                Sign In
              </Button>
              <Button onClick={handleGetStarted} data-testid="button-get-started">
                Get Started
              </Button>
            </div>

            <button 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200">
            <div className="px-4 py-2 space-y-2">
              <a href="#features" className="block py-2 text-slate-600">Features</a>
              <a href="#pricing" className="block py-2 text-slate-600">Pricing</a>
              <a href="#about" className="block py-2 text-slate-600">About</a>
              <div className="pt-2 space-y-2">
                <Button variant="ghost" className="w-full" onClick={handleSignIn}>
                  Sign In
                </Button>
                <Button className="w-full" onClick={handleGetStarted}>
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div>
                  <h1 className="text-5xl font-bold text-slate-900 leading-tight">
                    Master Your <span className="text-primary">Competitive Exams</span> with ExamGOAL
                  </h1>
                  <p className="text-xl text-slate-600 mt-6 leading-relaxed">
                    Comprehensive quiz platform for JEE Main, JEE Advanced, NEET, SSC CGL, and more. 
                    Practice with real exam patterns, track progress, and achieve your goals.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="lg" 
                    className="text-lg px-8 py-4" 
                    onClick={handleGetStarted}
                    data-testid="button-start-trial"
                  >
                    Start Free Trial
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="text-lg px-8 py-4"
                    data-testid="button-view-demo"
                  >
                    View Demo
                  </Button>
                </div>

                <div className="flex items-center space-x-8 pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-slate-900" data-testid="text-active-students">50K+</div>
                    <div className="text-sm text-slate-600">Active Students</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-slate-900" data-testid="text-practice-questions">100K+</div>
                    <div className="text-sm text-slate-600">Practice Questions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-slate-900" data-testid="text-success-rate">95%</div>
                    <div className="text-sm text-slate-600">Success Rate</div>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                  alt="Students studying online with laptops" 
                  className="rounded-2xl shadow-2xl w-full"
                />
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">Quiz Completed!</div>
                      <div className="text-sm text-slate-600">Score: 95/100</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Comprehensive Learning Platform</h2>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                Everything you need to excel in competitive exams with advanced features and analytics
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-6">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Real-time Quiz Engine</h3>
                  <p className="text-slate-600">
                    Advanced timer functionality, instant feedback, and seamless question navigation for optimal exam practice.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center mb-6">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Advanced Analytics</h3>
                  <p className="text-slate-600">
                    Detailed performance tracking, subject-wise analysis, and personalized improvement recommendations.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-warning rounded-xl flex items-center justify-center mb-6">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Comprehensive Content</h3>
                  <p className="text-slate-600">
                    Extensive question banks for JEE, NEET, SSC CGL, and more with previous year papers and mock tests.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-6">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Cross-Platform Access</h3>
                  <p className="text-slate-600">
                    Seamless experience across Android, iOS, and web platforms with offline quiz capabilities.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center mb-6">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Admin Management</h3>
                  <p className="text-slate-600">
                    Powerful admin panel for content management, user analytics, and subscription monitoring.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-8 hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-warning rounded-xl flex items-center justify-center mb-6">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Subscription Plans</h3>
                  <p className="text-slate-600">
                    Flexible pricing with Stripe integration, usage tracking, and seamless plan upgrades.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">EG</span>
                </div>
                <span className="text-xl font-bold">ExamGOAL</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Comprehensive quiz platform for competitive exam preparation with advanced analytics and cross-platform support.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Exams</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">JEE Main</a></li>
                <li><a href="#" className="hover:text-white transition-colors">JEE Advanced</a></li>
                <li><a href="#" className="hover:text-white transition-colors">NEET</a></li>
                <li><a href="#" className="hover:text-white transition-colors">SSC CGL</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Web App</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Android App</a></li>
                <li><a href="#" className="hover:text-white transition-colors">iOS App</a></li>
                <li><a href="/admin" className="hover:text-white transition-colors">Admin Panel</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 mt-12 pt-8 text-center text-slate-300">
            <p>&copy; 2024 ExamGOAL. All rights reserved. Built with Next.js, GraphQL, and Prisma.</p>
          </div>
        </div>
      </footer>

      {/* Authentication Modal */}
      <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-slate-900 mb-2">
              Welcome to ExamGOAL
            </DialogTitle>
            <p className="text-center text-slate-600">
              Sign in to start your exam preparation journey
            </p>
          </DialogHeader>

          <form className="space-y-6">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                type="email"
                id="email"
                name="email"
                placeholder="your.email@example.com"
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                data-testid="input-password"
              />
            </div>

            <Button 
              type="button" 
              className="w-full" 
              onClick={handleSignIn}
              data-testid="button-modal-signin"
            >
              Sign In
            </Button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-background text-slate-500">Or continue with</span>
              </div>
            </div>

            <Button 
              type="button" 
              variant="outline" 
              className="w-full"
              onClick={handleGoogleAuth}
              data-testid="button-google-auth"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            Don't have an account?{" "}
            <button 
              className="text-primary hover:text-blue-700 font-medium"
              onClick={handleSignIn}
              data-testid="link-signup"
            >
              Sign up here
            </button>
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
