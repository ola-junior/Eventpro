import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiCalendar, HiUsers, HiStar, HiGlobe, HiArrowRight, HiPlay, HiCheck } from 'react-icons/hi';

const stats = [
  { label: 'Events Hosted', value: '10,000+', icon: HiCalendar },
  { label: 'Happy Clients', value: '50,000+', icon: HiUsers },
  { label: 'Average Rating', value: '4.9/5', icon: HiStar },
  { label: 'Countries', value: '30+', icon: HiGlobe },
];

const features = [
  { title: 'Wedding Planning', desc: 'Create your dream wedding with our expert planning tools and vendor network.', icon: '💍' },
  { title: 'Corporate Events', desc: 'Professional conferences, seminars, and team-building events made easy.', icon: '🏢' },
  { title: 'Concerts & Festivals', desc: 'Manage large-scale entertainment events with advanced ticketing.', icon: '🎵' },
  { title: 'Private Parties', desc: 'Birthday celebrations, anniversaries, and intimate gatherings.', icon: '🎉' },
  { title: 'Conferences', desc: 'Multi-track conferences with speaker management and networking.', icon: '🎤' },
  { title: 'Custom Events', desc: 'Tailored solutions for any type of event you can imagine.', icon: '✨' },
];

const testimonials = [
  { name: 'Sarah Johnson', role: 'Wedding Planner', text: 'EventPro transformed how I manage weddings. The vendor coordination alone saved me 20 hours per event.', rating: 5 },
  { name: 'Michael Chen', role: 'Corporate Events Manager', text: 'The analytics dashboard gives us incredible insights. Our event ROI has increased by 40% since switching.', rating: 5 },
  { name: 'Emily Rodriguez', role: 'Festival Organizer', text: 'Managing 50,000+ attendees was seamless. The ticketing system and real-time updates are game-changers.', rating: 5 },
];

const Home = () => {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-2 bg-gold-500/10 border border-gold-500/20 rounded-full text-gold-400 text-sm font-medium mb-6">
                ✨ #1 Event Management Platform
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-6">
                Create <span className="gradient-text">Unforgettable</span> Events with Ease
              </h1>
              <p className="text-lg text-navy-300 mb-8 max-w-lg">
                The all-in-one platform for planning, managing, and monetizing professional events. From intimate gatherings to grand festivals.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary text-center flex items-center justify-center gap-2">
                  Start Free Trial <HiArrowRight className="w-5 h-5" />
                </Link>
                <button className="btn-outline flex items-center justify-center gap-2">
                  <HiPlay className="w-5 h-5" /> Watch Demo
                </button>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 border-2 border-navy-900 flex items-center justify-center text-navy-950 text-xs font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-white font-semibold">50,000+ Users</p>
                  <p className="text-navy-400 text-sm">Trust EventPro</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl p-8 border border-navy-700 shadow-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-white font-semibold">Upcoming Events</h3>
                    <span className="text-gold-400 text-sm">View All</span>
                  </div>
                  {['Tech Conference 2024', 'Summer Music Festival', 'Corporate Gala Night'].map((event, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-navy-700/50 transition-colors mb-2">
                      <div className="w-12 h-12 bg-gradient-to-br from-gold-400/20 to-gold-600/20 rounded-lg flex items-center justify-center">
                        <HiCalendar className="w-6 h-6 text-gold-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">{event}</p>
                        <p className="text-navy-400 text-xs">Dec {15 + i}, 2024 • 500+ attendees</p>
                      </div>
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">Live</span>
                    </div>
                  ))}
                </div>
                <div className="absolute -bottom-4 -right-4 bg-gradient-to-br from-gold-400 to-gold-600 rounded-xl p-4 shadow-xl">
                  <p className="text-navy-950 font-bold text-2xl">98%</p>
                  <p className="text-navy-800 text-xs">Satisfaction Rate</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-navy-900 border-b border-navy-100 dark:border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-14 h-14 bg-gold-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-7 h-7 text-gold-500" />
                </div>
                <p className="text-3xl font-bold text-navy-900 dark:text-white">{stat.value}</p>
                <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features/Services Section */}
      <section className="py-20 bg-navy-50 dark:bg-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">Everything You Need to <span className="gradient-text">Plan Events</span></h2>
            <p className="section-subtitle">From weddings to corporate conferences, we provide the tools and services for every occasion.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-8 hover:border-gold-500/30 group"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-navy-900 dark:text-white mb-3 group-hover:text-gold-500 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-navy-500 dark:text-navy-400 text-sm leading-relaxed">{feature.desc}</p>
                <Link to="/services" className="inline-flex items-center gap-1 text-gold-500 text-sm font-medium mt-4 hover:gap-2 transition-all">
                  Learn More <HiArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">Loved by <span className="gradient-text">Event Professionals</span></h2>
            <p className="section-subtitle">See what our users have to say about their experience with EventPro.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card p-8"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <HiStar key={j} className="w-5 h-5 text-gold-500" />
                  ))}
                </div>
                <p className="text-navy-600 dark:text-navy-300 text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                    <span className="text-navy-950 font-bold text-sm">{t.name[0]}</span>
                  </div>
                  <div>
                    <p className="text-navy-900 dark:text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-navy-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 bg-navy-50 dark:bg-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">Simple, Transparent <span className="gradient-text">Pricing</span></h2>
            <p className="section-subtitle">Choose the plan that fits your needs. Start free, upgrade anytime.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: '$29', period: '/mo', features: ['5 Events/month', '100 Tickets/event', 'Basic Analytics', 'Email Support'] },
              { name: 'Professional', price: '$79', period: '/mo', features: ['Unlimited Events', '1,000 Tickets/event', 'Advanced Analytics', 'Priority Support', 'Custom Branding', 'Vendor Management'], popular: true },
              { name: 'Enterprise', price: '$199', period: '/mo', features: ['Everything in Pro', 'Unlimited Tickets', 'API Access', 'Dedicated Manager', 'White Label', 'SLA Guarantee'] },
            ].map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`card p-8 relative ${plan.popular ? 'border-gold-500 ring-2 ring-gold-500/20' : ''}`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gold-500 text-navy-950 text-xs font-bold rounded-full">
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-semibold text-navy-900 dark:text-white">{plan.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold text-navy-900 dark:text-white">{plan.price}</span>
                  <span className="text-navy-500">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-navy-600 dark:text-navy-300">
                      <HiCheck className="w-5 h-5 text-gold-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/pricing"
                  className={`block text-center py-3 rounded-lg font-semibold transition-all ${
                    plan.popular ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-navy-900 to-navy-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              Ready to Create Your Next <span className="gradient-text">Amazing Event</span>?
            </h2>
            <p className="text-navy-300 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of event professionals who trust EventPro. Start your free trial today — no credit card required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-center flex items-center justify-center gap-2">
                Start Free Trial <HiArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/contact" className="btn-outline text-center">
                Contact Sales
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
