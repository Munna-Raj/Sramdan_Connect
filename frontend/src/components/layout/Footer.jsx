import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">SC</span>
            </div>
            <span className="text-lg font-bold text-white">Sramdan Connect</span>
          </div>
          <p className="text-sm text-gray-400">
            Connecting communities through volunteer service and transparent donations across Nepal.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/campaigns" className="hover:text-primary-light transition-colors">Campaigns</Link></li>
            <li><Link to="/about" className="hover:text-primary-light transition-colors">About Sramdan</Link></li>
            <li><Link to="/register" className="hover:text-primary-light transition-colors">Join Us</Link></li>
            <li><Link to="/verify-certificate" className="hover:text-primary-light transition-colors">Verify Certificate</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Roles</h4>
          <ul className="space-y-2 text-sm">
            <li>Volunteers</li>
            <li>Organizers</li>
            <li>Donors</li>
            <li>Administrators</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>📧 info@sramdanconnect.com</li>
            <li>📞 +977-1-4567890</li>
            <li>📍 Kathmandu, Nepal</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} Sramdan Connect. All rights reserved. Built with ❤️ for Nepal.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
