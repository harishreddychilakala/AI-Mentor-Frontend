import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const LINKS = {
  Product:  ['Features', 'Roadmap Generator', 'Mentor Chat', 'Pricing'],
  Company:  ['About', 'Blog', 'Careers', 'Press'],
  Legal:    ['Privacy Policy', 'Terms of Service', 'Cookie Policy'],
};

function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* Top row */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">

          {/* Brand column — takes 2 cols */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm">
                🎓
              </div>
              <span className="text-white font-bold text-lg">
                AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Mentor</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              AI-powered career mentorship that builds real learning paths, not generic advice.
            </p>

            {/* Social icons */}
            <div className="flex gap-3 mt-6">
              {['𝕏', 'in', 'gh'].map((s) => (
                <a key={s} href="#"
                   className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white text-xs font-bold transition-all duration-200">
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([heading, items]) => (
            <div key={heading}>
              <p className="text-white text-sm font-semibold mb-4">{heading}</p>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors duration-200">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">© 2025 AI Mentor. All rights reserved.</p>
          <p className="text-slate-600 text-xs">Built with ❤️ for developers worldwide</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
