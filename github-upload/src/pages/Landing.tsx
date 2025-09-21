import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  Bot,
  ArrowRight,
  CheckCircle,
  Wifi,
  WifiOff,
  MessageCircle,
  Sparkles,
  BarChart3,
  Users,
  Zap,
  Shield,
  Clock,
  Star,
  Quote,
  Play,
  Eye,
  Search,
  Rocket,
  Palette,
  FileText,
  TrendingUp,
  Map,
  Goal,
  Route,
  Building,
  User,
  MapPin,
  Clipboard,
  SearchCheck,
  Grid3X3,
  Users2,
  BarChart,
  MessageSquare,
  FlaskConical,
  Database,
  Network,
  Layout,
  Lightbulb,
  Calculator
} from 'lucide-react';
// Removed SupabaseAPI import - tools now handled by N8N/OpenAI
// Removed StrategyTool import - tools now handled by N8N/OpenAI

const Landing: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [visibleTestimonials, setVisibleTestimonials] = useState<number[]>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  // Removed tools state - tools are now handled by N8N/OpenAI
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Icon mapping for strategy tools
  const iconMap: { [key: string]: React.ComponentType<any> } = {
    Target,
    Search,
    Users,
    FileText,
    Map,
    Goal,
    Route,
    Building,
    User,
    MapPin,
    Clipboard,
    SearchCheck,
    Grid3X3,
    Users2,
    BarChart,
    MessageSquare,
    FlaskConical,
    Database,
    Network,
    Layout,
    Lightbulb,
    Calculator,
    Eye,
    TrendingUp,
    Bot,
    Zap,
    Shield,
    Clock,
    Star,
    Play,
    Rocket,
    Palette
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Fetch strategy tools
  // Removed tools fetching - tools are now handled by N8N/OpenAI


  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute('data-index') || '0');
            setVisibleTestimonials(prev => [...prev, index]);
          }
        });
      },
      { threshold: 0.1 }
    );

    const testimonialElements = document.querySelectorAll('[data-testimonial]');
    testimonialElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const testimonials = [
    {
      name: "Riley W.",
      role: "Marketing Professional",
      company: "Customer Persona Builder",
      content: "This gave me the clearest picture I've ever had of our target audience, it made building campaigns so much easier.",
      avatar: "RW"
    },
    {
      name: "Jonah R.",
      role: "Marketing Professional",
      company: "Insight To Action Framework",
      content: "It helped us move from 'that's a good insight' to an actual plan we could run with super useful for fast moving projects.",
      avatar: "JR"
    },
    {
      name: "Marsh W.",
      role: "Marketing Professional",
      company: "Customer Clarity Canvas",
      content: "This made our value proposition 10 times sharper. It uncovered gaps we didn't know were confusing our message.",
      avatar: "MW"
    },
    {
      name: "Kate P.",
      role: "Marketing Professional",
      company: "USECMO.AI",
      content: "This helps pull everything together in a way I can actually use with clients. It makes the thinking sharper and the work faster.",
      avatar: "KP"
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen bg-white relative overflow-hidden"
    >
      {/* Floating Background Elements */}
      <motion.div 
        className="fixed inset-0 pointer-events-none"
        style={{ y, opacity }}
      >
        <motion.div
          className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-r from-blue-400/20 to-cyan-400/20 rounded-full blur-xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-40 right-20 w-32 h-32 bg-gradient-to-r from-teal-400/20 to-blue-400/20 rounded-full blur-xl"
          animate={{
            x: [0, -25, 0],
            y: [0, 15, 0],
            scale: [1, 0.8, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
        <motion.div
          className="absolute bottom-40 left-1/4 w-24 h-24 bg-gradient-to-r from-cyan-400/20 to-teal-400/20 rounded-full blur-xl"
          animate={{
            x: [0, 20, 0],
            y: [0, -30, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
      </motion.div>
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="relative overflow-hidden bg-gradient-to-br from-gradient-from/5 to-gradient-to/5"
      >
        {/* Animated Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-gradient-from/5 to-gradient-to/5"></div>
        <motion.div 
          className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-from/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.6, 0.3, 0.6],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <div className="text-center">
            {/* Trust Badge */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-2 mb-8"
            >
              <motion.div 
                className="w-2 h-2 bg-green-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-sm font-medium text-gray-700">Trusted by Marketing Professionals Worldwide</span>
            </motion.div>
            
            {/* Main Heading */}
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-6xl md:text-8xl font-bold text-gray-900 leading-tight mb-12"
            >
              <motion.span
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
              >
                Your Personal
              </motion.span>
              <motion.span 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 1.0 }}
                className="block bg-gradient-to-r from-gradient-from to-gradient-to bg-clip-text text-transparent mt-4"
              >
                Marketing Coach
              </motion.span>
            </motion.h1>
            
            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-12"
            >
              Get personalized marketing strategies to solve the real issues, achieve marketing goals, and streamline your business execution — instantly.
            </motion.p>
            
            {/* CTA Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
            >
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
              <Link
                to="/chat"
                  className="group bg-gradient-to-r from-gradient-from to-gradient-to hover:from-gradient-via hover:to-gradient-from text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 inline-flex items-center justify-center space-x-2 shadow-xl hover:shadow-2xl"
                >
                  <span>Start for Free</span>
                  <motion.div
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </Link>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
              <Link
                to="/projects"
                  className="group px-8 py-4 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 rounded-xl text-lg font-semibold transition-all duration-300 inline-flex items-center justify-center space-x-2 bg-white/50 backdrop-blur-sm hover:bg-white/80"
                >
                  <span>Save by Project & Organize for Free</span>
                  <motion.div
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>
            
            {/* Stats */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.6 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto"
            >
              {[
                { number: "300%", label: "ROI Increase" },
                { number: "90%", label: "Time Saved" },
                { number: "100%", label: "Accuracy Rate" }
              ].map((stat, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 1.8 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="text-center"
                >
                  <motion.div 
                    className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gradient-from to-gradient-to bg-clip-text text-transparent mb-2"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 200, 
                      delay: 2 + index * 0.1 
                    }}
                  >
                    {stat.number}
                  </motion.div>
                  <div className="text-base text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* How It Works Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="py-24 bg-white"
      >
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl font-bold text-gray-900 mb-6">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Get your personalized marketing strategy in three simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: MessageCircle,
                title: "1. Share Your Challenge",
                description: "Tell our AI coach about your marketing challenge, goals, and current situation. No complex forms or lengthy questionnaires."
              },
              {
                icon: Sparkles,
                title: "2. AI Generates Strategy",
                description: "Our AI analyzes your situation and creates a personalized marketing strategy using proven frameworks and best practices."
              },
              {
                icon: BarChart3,
                title: "3. Execute & Optimize",
                description: "Get actionable steps, track your progress, and receive ongoing optimization recommendations from your AI coach."
              }
            ].map((step, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative"
              >
                <motion.div 
                  className="absolute -inset-1 bg-gradient-to-r from-gradient-from to-gradient-to rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"
                  whileHover={{ scale: 1.05 }}
                />
                <div className="relative bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
                  <motion.div 
                    className="w-16 h-16 bg-gradient-to-r from-gradient-from to-gradient-to rounded-2xl flex items-center justify-center mb-6"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <step.icon className="w-8 h-8 text-white" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
            </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Why USECMO Section */}
      <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">Why Choose USECMO.AI?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The most advanced AI marketing strategy platform trusted by professionals worldwide
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Instant Results</h3>
                <p className="text-gray-600">Get your marketing strategy in minutes, not weeks</p>
              </div>
            </div>
            
            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6 text-white" />
                </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">AI-Powered Intelligence</h3>
                <p className="text-gray-600">Advanced AI that learns and adapts to your business</p>
                </div>
            </div>

            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-white" />
                </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Proven Frameworks</h3>
                <p className="text-gray-600">Built on industry-proven marketing methodologies</p>
              </div>
          </div>

            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Expert-Level Guidance</h3>
                <p className="text-gray-600">Access to marketing expertise without the high cost</p>
              </div>
            </div>
            
            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6 text-white" />
                        </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">24/7 Availability</h3>
                <p className="text-gray-600">Get help whenever you need it, day or night</p>
                        </div>
                      </div>
            
            <div className="group flex items-start space-x-4 p-6 rounded-2xl hover:bg-white/50 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Star className="w-6 h-6 text-white" />
                    </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Continuous Optimization</h3>
                <p className="text-gray-600">Ongoing improvements based on your results</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">What Our Users Say</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join thousands of professionals who trust USECMO.AI for their marketing strategy needs
            </p>
              </div>

          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                data-testimonial
                data-index={index}
                className={`group relative transform transition-all duration-700 ${
                  visibleTestimonials.includes(index) 
                    ? 'translate-y-0 opacity-100' 
                    : 'translate-y-8 opacity-0'
                }`}
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-gradient-from to-gradient-to rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
                  <Quote className="w-8 h-8 text-gradient-from mb-4" />
                  <p className="text-gray-700 text-lg leading-relaxed mb-6">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-full flex items-center justify-center text-white font-bold">
                      {testimonial.avatar}
                </div>
                    <div>
                      <div className="font-bold text-gray-900">{testimonial.name}</div>
                      <div className="text-gray-600">{testimonial.role}, {testimonial.company}</div>
                </div>
            </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strategy Tools Section */}
      <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">Strategy Tools</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Specialized marketing strategy tools powered by AI
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {[
              { id: '1', name: 'Vision Mapper', description: 'Define your marketing vision and strategic direction', category: 'discovery', icon_name: 'Target' },
              { id: '2', name: 'Strategic Smart Goal Builder', description: 'Create SMART goals aligned with your business objectives', category: 'strategy', icon_name: 'Goal' },
              { id: '3', name: 'Strategy-to-Action Roadmap', description: 'Transform strategy into actionable implementation plans', category: 'execution', icon_name: 'Route' },
              { id: '4', name: 'Brand Position Audit', description: 'Analyze and optimize your brand positioning', category: 'analysis', icon_name: 'Building' },
              { id: '5', name: 'Customer Clarity Canvas', description: 'Gain deep insights into your target customers', category: 'discovery', icon_name: 'User' },
              { id: '6', name: 'Customer Journey Blueprint', description: 'Map the complete customer experience journey', category: 'analysis', icon_name: 'MapPin' },
              { id: '7', name: 'Marketing Audit Checklist', description: 'Comprehensive audit of your current marketing efforts', category: 'analysis', icon_name: 'Clipboard' },
              { id: '8', name: 'Root Cause Explorer', description: 'Identify and analyze root causes of marketing challenges', category: 'analysis', icon_name: 'SearchCheck' },
              { id: '9', name: 'Priority Focus Grid', description: 'Prioritize marketing initiatives using strategic frameworks', category: 'strategy', icon_name: 'Grid3X3' },
              { id: '10', name: 'RACI Clarity Chart', description: 'Define roles and responsibilities for marketing initiatives', category: 'execution', icon_name: 'Users2' },
              { id: '11', name: 'KPI Builder Board', description: 'Design and track key performance indicators', category: 'optimization', icon_name: 'BarChart' },
              { id: '12', name: 'Positioning Script Generator', description: 'Create compelling positioning statements and messaging', category: 'strategy', icon_name: 'MessageSquare' },
              { id: '13', name: 'Experiment Builder Framework', description: 'Design and execute marketing experiments', category: 'execution', icon_name: 'FlaskConical' },
              { id: '14', name: 'Analytics Setup Validator', description: 'Ensure proper analytics tracking and measurement', category: 'optimization', icon_name: 'Database' },
              { id: '15', name: 'Data Integration Blueprint', description: 'Integrate data sources for comprehensive insights', category: 'optimization', icon_name: 'Network' },
              { id: '16', name: 'Data Dashboard Wireframe', description: 'Design effective data visualization dashboards', category: 'optimization', icon_name: 'Layout' },
              { id: '17', name: 'Insight-to-Action Framework', description: 'Convert data insights into actionable strategies', category: 'optimization', icon_name: 'Lightbulb' },
              { id: '18', name: 'Resource Planning Matrix', description: 'Plan and allocate marketing resources effectively', category: 'execution', icon_name: 'Calculator' }
            ].map((tool, index) => {
              const IconComponent = iconMap[tool.icon_name as keyof typeof iconMap] || Target;
              return (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group bg-white border border-gray-200 rounded-2xl p-6 hover:scale-105 hover:border-blue-500 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
                >
                  <div className="w-14 h-14 bg-gradient-to-r from-gradient-from to-gradient-to rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <IconComponent className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{tool.name}</h3>
                  <p className="text-gray-600 text-sm">{tool.description}</p>
                  <div className="mt-3">
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                      tool.category === 'discovery' ? 'bg-blue-100 text-blue-800' :
                      tool.category === 'analysis' ? 'bg-green-100 text-green-800' :
                      tool.category === 'strategy' ? 'bg-purple-100 text-purple-800' :
                      tool.category === 'execution' ? 'bg-orange-100 text-orange-800' :
                      tool.category === 'optimization' ? 'bg-pink-100 text-pink-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {tool.category.charAt(0).toUpperCase() + tool.category.slice(1)}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-gradient-to-r from-gradient-from to-gradient-to relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold text-white mb-6">
            Get Your Personalized Strategy in Minutes
          </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who trust USECMO.AI for their marketing strategy needs.
          </p>
          <Link
            to="/chat"
            className="group bg-white text-gradient-from hover:bg-gray-50 px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 inline-flex items-center space-x-2 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
          >
            <span>Start Now</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <img 
                  src="/USECMOAI.png" 
                  alt="USECMO AI" 
                  className="h-8 w-auto"
                />
              </div>
              <p className="text-gray-400 max-w-md">
                Professional AI marketing strategy platform designed for enterprise-level 
                compliance and efficiency.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link></li>
                <li><Link to="/projects" className="text-gray-400 hover:text-white transition-colors">Projects</Link></li>
                <li><Link to="/chat" className="text-gray-400 hover:text-white transition-colors">AI Coach</Link></li>
                <li><Link to="/settings" className="text-gray-400 hover:text-white transition-colors">Settings</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Resources</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 USECMO.AI. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a>
            </div>
          </div>
    </div>
      </footer>
    </motion.div>
  );
};

export default Landing;