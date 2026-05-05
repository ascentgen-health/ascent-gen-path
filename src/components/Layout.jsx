import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Info, LogOut, TrendingUp, Settings as SettingsIcon, Menu, X } from 'lucide-react';
// Logo imported via img tag below
import { base44 } from '@/api/base44Client';
import { useState } from 'react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/records', label: 'Records', icon: ClipboardList },
  { to: '/trends', label: 'Trends', icon: TrendingUp },
  { to: '/about', label: 'About', icon: Info },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="border-b flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 relative"
        style={{ borderColor: 'var(--line)', backgroundColor: 'var(--panel)' }}
      >
        {/* Gradient line */}
        <div
          className="absolute top-0 left-0 right-0 h-px pointer-events-none"
          style={{ background: 'linear-gradient(to right, transparent, rgba(200,132,26,0.5), transparent)' }}
        />
        {/* Logo + branding (compact) */}
        <div className="flex items-center gap-2 shrink-0">
          <div>
            <h1 className="font-cinzel text-xs sm:text-base tracking-widest uppercase leading-tight" style={{ color: 'var(--text)' }}>
              Ascent<span style={{ color: '#E4A83C' }}>gen</span>
            </h1>
            <p className="font-cormorant italic text-[10px] tracking-wider leading-tight" style={{ color: 'var(--text3)' }}>
              Heat. Rhythm. Ascent.
            </p>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="flex flex-col items-center justify-center px-3 py-2 transition-all"
              style={({ isActive }) => ({
                color: isActive ? '#E4A83C' : 'var(--text2)',
                backgroundColor: isActive ? 'rgba(200,132,26,0.08)' : 'transparent',
                minWidth: 44,
                minHeight: 44,
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} />
                  <span className="font-jost text-xs mt-0.5" style={{ color: isActive ? '#E4A83C' : 'var(--text3)' }}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          <div className="w-px h-6 mx-1" style={{ backgroundColor: 'var(--line)' }} />

          <button
            onClick={() => base44.auth.logout()}
            className="flex flex-col items-center justify-center px-3 py-2 transition-all"
            style={{ color: 'var(--text3)', minWidth: 44, minHeight: 44 }}
            title="Sign out"
          >
            <LogOut size={16} />
            <span className="font-jost text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Out</span>
          </button>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="sm:hidden flex items-center justify-center p-2 transition-all"
          style={{ color: 'var(--text2)' }}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <nav
          className="sm:hidden flex flex-col"
          style={{ backgroundColor: 'var(--panel)', borderBottom: '1px solid var(--line)' }}
        >
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 transition-all border-t"
              style={({ isActive }) => ({
                borderTopColor: 'var(--line)',
                color: isActive ? '#E4A83C' : 'var(--text2)',
                backgroundColor: isActive ? 'rgba(200,132,26,0.08)' : 'transparent',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} />
                  <span className="font-jost text-sm" style={{ color: isActive ? '#E4A83C' : 'var(--text2)' }}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          <button
            onClick={() => {
              base44.auth.logout();
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 px-4 py-3 transition-all border-t"
            style={{ borderTopColor: 'var(--line)', color: 'var(--text2)' }}
          >
            <LogOut size={18} />
            <span className="font-jost text-sm">Sign Out</span>
          </button>
        </nav>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}