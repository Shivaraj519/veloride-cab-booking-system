import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Navigation, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Portals', href: '/portals' },
    { label: 'Services', href: '/#services' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Safety', href: '/#safety' },
    { label: 'Contact', href: '/#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DDD1] bg-[#FFFDF8]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-[#242321]">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E87532] text-[#FFFDF8]">
            <Navigation className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">VeloRide</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-[#E87532] ${
                location.pathname === item.href ? 'text-[#E87532]' : 'text-[#242321]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link to={user.dashboardPath} className="btn-secondary py-2 text-xs">
                {user.role === 'DRIVER'
                  ? 'Driver Console'
                  : user.role === 'ADMIN'
                  ? 'Admin Console'
                  : 'Book a Ride'}
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DDD1] px-3 py-2 text-xs font-medium text-[#242321] hover:border-[#C65D35]"
              >
                <User className="h-3.5 w-3.5" />
                {user.fullName.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[#77716A] hover:text-[#C65D35]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-[#E5DDD1] p-2 text-[#242321] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#E5DDD1] bg-[#FFFDF8] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-[#242321] hover:text-[#E87532]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#E5DDD1] pt-3">
              {user ? (
                <>
                  <Link
                    to={user.dashboardPath}
                    onClick={() => setOpen(false)}
                    className="btn-primary w-full"
                  >
                    Go to Dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
