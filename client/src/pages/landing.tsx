import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Clock, 
  Target, 
  Trophy, 
  Users,
  CheckCircle,
  Star,
  ArrowRight,
  Zap
} from "lucide-react";

export default function Landing() {
  const { user } = useAuth();

  const features = [
    {
      icon: BookOpen,
      title: "Comprehensive Question Bank",
      description: "Access 10,000+ carefully curated questions across all subjects",
    },
    {
      icon: Clock,
      title: "Real-time Mock Tests",
      description: "Experience exam conditions with our timed mock test environment",
    },
    {
      icon: Target,
      title: "Performance Analytics",
      description: "Track your progress with detailed analytics and performance insights",
    },
    {
      icon: Trophy,
      title: "Achievement System",
      description: "Stay motivated with badges, leaderboards, and achievement milestones",
    },
  ];

  const examCategories = [
    { name: "JEE Main", subjects: "Physics, Chemistry, Mathematics", tests: 50, icon: "🎓" },
    { name: "JEE Advanced", subjects: "Physics, Chemistry, Mathematics", tests: 30, icon: "🚀" },
    { name: "NEET", subjects: "Physics, Chemistry, Biology", tests: 40, icon: "🏥" },
    { name: "SSC CGL", subjects: "Quantitative, Reasoning, English, GK", tests: 35, icon: "🏛️" },
  ];

  const testimonials = [
    {
      name: "Aarav Sharma",
      exam: "JEE Main 2024",
      score: "AIR 245",
      comment: "ExamGOAL's mock tests were incredibly helpful. The question quality is excellent!",
      rating: 5,
    },
    {
      name: "Priya Patel",
      exam: "NEET 2024",
      score: "AIR 890",
      comment: "The detailed analytics helped me identify my weak areas and improve consistently.",
      rating: 5,
    },
    {
      name: "Rohan Kumar",
      exam: "JEE Advanced 2024",
      score: "AIR 156",
      comment: "Best platform for competitive exam preparation. Highly recommend!",
      rating: 5,
    },
  ];

  if (user) {
    window.location.href = "/home";
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">E</span>
              </div>
              <span className="text-2xl font-bold text-primary">ExamGOAL</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/api/login"}>
                Sign In
              </Button>
              <Button onClick={() => window.location.href = "/api/login"} data-testid="button-get-started">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Master Your <span className="text-primary">Competitive Exams</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Join thousands of successful candidates who achieved their dreams with ExamGOAL's 
            comprehensive test preparation platform. Practice, analyze, and excel!
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" onClick={() => window.location.href = "/api/login"} data-testid="button-start-free">
              <Zap className="h-5 w-5 mr-2" />
              Start Free Trial
            </Button>
            <Button variant="outline" size="lg">
              Watch Demo
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary" data-testid="stat-students">50,000+</div>
            <div className="text-gray-600">Active Students</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary" data-testid="stat-questions">1M+</div>
            <div className="text-gray-600">Practice Questions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary" data-testid="stat-tests">10,000+</div>
            <div className="text-gray-600">Mock Tests</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary" data-testid="stat-success">95%</div>
            <div className="text-gray-600">Success Rate</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive features designed to maximize your exam preparation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Exam Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Prepare for Major Competitive Exams
            </h2>
            <p className="text-xl text-gray-600">
              Specialized preparation for India's top competitive examinations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {examCategories.map((exam, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="text-3xl">{exam.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2" data-testid={`exam-${index}`}>
                        {exam.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3">{exam.subjects}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{exam.tests} Mock Tests</Badge>
                        <Button variant="outline" size="sm">
                          Explore <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600">
              Hear from students who achieved their dreams with ExamGOAL
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-4 italic">"{testimonial.comment}"</p>
                  <div className="border-t pt-4">
                    <div className="font-semibold" data-testid={`testimonial-name-${index}`}>
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600">{testimonial.exam}</div>
                    <Badge variant="outline" className="mt-2">{testimonial.score}</Badge>
                  </div>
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
            Join ExamGOAL today and take the first step towards achieving your exam goals
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" variant="secondary" onClick={() => window.location.href = "/api/login"}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-primary">
              View Pricing
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">E</span>
                </div>
                <span className="text-xl font-bold">ExamGOAL</span>
              </div>
              <p className="text-gray-400">
                Empowering students to achieve their competitive exam goals with comprehensive preparation tools.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Exams</h4>
              <ul className="space-y-2 text-gray-400">
                <li>JEE Main</li>
                <li>JEE Advanced</li>
                <li>NEET</li>
                <li>SSC CGL</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Mock Tests</li>
                <li>Question Bank</li>
                <li>Performance Analytics</li>
                <li>Study Materials</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li>About Us</li>
                <li>Contact</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ExamGOAL. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}