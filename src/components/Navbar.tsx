import React, { useState, useEffect } from 'react';
import { PERSONAL_INFO } from '../data/portfolio';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'About', href: '#about' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Projects', href: '#projects' },
    { name: 'Awards', href: '#awards' },
    { name: 'Contact', href: '#contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-0 left-0 right-0 z-50 transition-all duration-200">
      {/* Small "Currently" strip near the top */}
      <div className="w-full bg-[#161920] border-b border-[#262b37] px-4 py-1.5 text-xs text-[#9ca3af] flex items-center justify-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#ea580c] animate-pulse"></span>
        <span className="text-[11px] uppercase tracking-wider font-semibold text-[#f3f4f6]">
          Currently:
        </span>
        <span className="text-[11px] text-[#e5e7eb] font-medium">
          {PERSONAL_INFO.currently}
        </span>
      </div>

      {/* Main Sticky Navbar */}
      <header
        className={`w-full backdrop-blur-md transition-colors border-b ${
          scrolled
            ? 'bg-[#0f1115]/90 border-[#262b37] shadow-lg shadow-black/30'
            : 'bg-[#0f1115]/80 border-[#262b37]/50'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className="group flex items-center gap-2 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#161920] border border-[#262b37] flex items-center justify-center text-[#ea580c] font-condensed font-bold text-lg group-hover:border-[#ea580c] transition-colors">
              A
            </div>
            <div className="flex flex-col">
              <span className="font-condensed text-xl font-bold tracking-wider uppercase text-white group-hover:text-[#ea580c] transition-colors leading-none">
                {PERSONAL_INFO.name}
              </span>
              <span className="text-[10px] text-[#9ca3af] tracking-wide">
                VIT Vellore
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#ea580c] bg-[#ea580c]/10 font-semibold'
                      : 'text-[#9ca3af] hover:text-white hover:bg-[#161920]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Quick CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
            >
              <span>Get in touch</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-[#9ca3af] hover:text-white hover:bg-[#161920] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#161920] border-b border-[#262b37] px-4 pt-2 pb-4 space-y-1 animate-fade-in shadow-xl">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#ea580c] bg-[#ea580c]/10 font-bold'
                      : 'text-[#9ca3af] hover:text-white hover:bg-[#0f1115]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
            <div className="pt-2">
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, '#contact')}
                className="block text-center w-full py-2.5 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Get in touch
              </a>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
