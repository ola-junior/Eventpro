import { Link } from 'react-router-dom';
import { HiMail, HiPhone, HiLocationMarker } from 'react-icons/hi';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-navy-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center space-x-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
                <span className="text-navy-950 font-bold text-xl">E</span>
              </div>
              <span className="text-xl font-display font-bold">
                Event<span className="text-gold-500">Pro</span>
              </span>
            </Link>
            <p className="text-navy-400 text-sm leading-relaxed mb-6">
              The premier enterprise event planning and management platform. Create unforgettable experiences with professional tools.
            </p>
            <div className="flex space-x-3">
              {[FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 bg-navy-800 rounded-lg flex items-center justify-center text-navy-400 hover:bg-gold-500 hover:text-navy-950 transition-all duration-300">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-gold-500">Quick Links</h3>
            <ul className="space-y-3">
              {['About Us', 'Services', 'Events', 'Pricing', 'Blog', 'Contact'].map((link) => (
                <li key={link}>
                  <Link to={`/${link.toLowerCase().replace(' ', '-')}`} className="text-navy-400 hover:text-gold-400 transition-colors text-sm">
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-gold-500">Services</h3>
            <ul className="space-y-3">
              {['Wedding Planning', 'Corporate Events', 'Birthday Parties', 'Concerts & Festivals', 'Conferences', 'Custom Packages'].map((service) => (
                <li key={service}>
                  <Link to="/services" className="text-navy-400 hover:text-gold-400 transition-colors text-sm">
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-gold-500">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <HiLocationMarker className="w-5 h-5 text-gold-500 mt-0.5 flex-shrink-0" />
                <span className="text-navy-400 text-sm">123 Event Street, Suite 100, New York, NY 10001</span>
              </li>
              <li className="flex items-center space-x-3">
                <HiPhone className="w-5 h-5 text-gold-500 flex-shrink-0" />
                <span className="text-navy-400 text-sm">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <HiMail className="w-5 h-5 text-gold-500 flex-shrink-0" />
                <span className="text-navy-400 text-sm">hello@eventpro.com</span>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Subscribe to Newsletter</h4>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 bg-navy-800 border border-navy-700 rounded-l-lg text-sm text-white placeholder-navy-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
                <button className="px-4 py-2 bg-gold-500 text-navy-950 rounded-r-lg font-semibold text-sm hover:bg-gold-400 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col md:flex-row items-center justify-between">
          <p className="text-navy-500 text-sm">
            © {new Date().getFullYear()} EventPro. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-navy-500 hover:text-navy-300 text-sm transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-navy-500 hover:text-navy-300 text-sm transition-colors">Terms of Service</Link>
            <Link to="/cookies" className="text-navy-500 hover:text-navy-300 text-sm transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
