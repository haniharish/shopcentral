import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { CATEGORY_MENU_ITEMS, ROUTES, buildCategoryPath } from '@/constants';
import { Logo } from '@/components/common';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!isValid) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('success');
    setMessage('Subscribed in demo preview mode. No live emails are dispatched.');
    setEmail('');
  };

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)]">
      <div className="container-editorial py-14 lg:py-18">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Logo variant="light" />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--color-warm-ivory)]/75">
              ShopCentral is a contemporary commerce house dedicated to enduring essentials across
              wardrobe, audio, living spaces, and botanical care.
            </p>
            <div className="pt-2 text-xs text-[var(--color-warm-ivory)]/60 space-y-1">
              <p>Support (Demo Placeholder): support@shopcentral.example</p>
              <p>Studio Desk Hours: Mon–Fri, 9:00 AM – 6:00 PM</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-gold)]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-warm-ivory)]/80">
              <li>
                <Link to={ROUTES.SHOP} className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CATEGORIES} className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to={ROUTES.COLLECTIONS} className="hover:text-white transition-colors">
                  Seasonal Collections
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ABOUT} className="hover:text-white transition-colors">
                  Our Philosophy
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SEARCH} className="hover:text-white transition-colors">
                  Search Catalog
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-gold)]">
              Departments
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-warm-ivory)]/80">
              {CATEGORY_MENU_ITEMS.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={buildCategoryPath(cat.slug)}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-gold)]">
              Journal & Dispatches
            </h3>
            <p className="text-sm text-[var(--color-warm-ivory)]/75">
              Receive seasonal release notes and editorial dispatches. (Demo subscription adapter)
            </p>
            <form onSubmit={handleSubscribe} noValidate className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-warm-ivory)]/45"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== 'idle') setStatus('idle');
                    }}
                    placeholder="you@example.com"
                    aria-label="Email address for newsletter"
                    className="h-11 w-full rounded-[var(--radius-sm)] border border-white/20 bg-white/5 pl-9 pr-3 text-sm text-[var(--color-warm-ivory)] placeholder:text-[var(--color-warm-ivory)]/45 focus:border-[var(--color-muted-gold)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="inline-flex h-11 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-terracotta)] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[var(--color-terracotta-hover)] cursor-pointer"
                >
                  <span>Join</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {status === 'error' && (
                <p role="alert" className="text-xs text-[#f2a69e]">
                  {message}
                </p>
              )}
              {status === 'success' && (
                <p role="status" className="flex items-center gap-1.5 text-xs text-[var(--color-sage)]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{message}</span>
                </p>
              )}
            </form>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-[var(--color-warm-ivory)]/65">
              <Link to={ROUTES.ACCOUNT} className="hover:text-white transition-colors">
                Account
              </Link>
              <Link to={ROUTES.ORDERS} className="hover:text-white transition-colors">
                Orders
              </Link>
              <Link to={ROUTES.WISHLIST} className="hover:text-white transition-colors">
                Wishlist
              </Link>
              <Link to={ROUTES.CART} className="hover:text-white transition-colors">
                Bag
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-[var(--color-warm-ivory)]/60 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} ShopCentral. Portfolio Commerce Platform.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to={ROUTES.PRIVACY} className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to={ROUTES.TERMS} className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link to={ROUTES.SHIPPING_POLICY} className="hover:text-white transition-colors">
              Shipping & Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
