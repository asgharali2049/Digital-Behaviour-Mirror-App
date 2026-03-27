import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-white font-semibold mb-4">About</h3>
            <p className="text-sm">Digital Behavior Mirror helps you understand your browsing habits and improve productivity.</p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Features</h3>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="hover:text-white">Passive Tracking</a></li>
              <li><a href="#" className="hover:text-white">Daily Insights</a></li>
              <li><a href="#" className="hover:text-white">Analytics</a></li>
              <li><a href="#" className="hover:text-white">Browser Extension</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Privacy</h3>
            <p className="text-sm">All data is stored locally. No account required. Your privacy is our priority.</p>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-8 text-center text-sm">
          <p>&copy; 2026 Digital Behavior Mirror. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
