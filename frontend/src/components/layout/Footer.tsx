import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { ROUTES } from '@/constants';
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
    <footer className="border-t border-[#1B0E0D] bg-[#E3E2DE] text-[#1B0E0D] overflow-hidden">
      <div className="container-editorial pt-14 pb-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* COLUMN 1: SHOPCENTRAL BRANDING */}
          <div className="lg:col-span-4 space-y-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-[#594D4A]">
              An experimental retail house built around material honesty, brutalist clarity, and
              lasting essentials across wardrobe, reference audio, living spaces, and botanical rituals.
            </p>
            <div className="border-t border-[#D9D9D9] pt-4 font-tech text-[10px] text-[#594D4A] space-y-1.5">
              <p>DESK // SUPPORT@SHOPCENTRAL.EXAMPLE</p>
              <p>ARCHIVE // SEASON 04 — MON–FRI 09:00–18:00</p>
            </div>
          </div>

          {/* COLUMN 2: SHOP */}
          <div className="lg:col-span-2">
            <h3 className="font-tech text-[11px] font-bold text-[#61220F] border-b border-[#D9D9D9] pb-2">
              SHOP
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              <li>
                <Link to={ROUTES.SHOP} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CATEGORIES} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Categories
                </Link>
              </li>
              <li>
                <Link to={ROUTES.COLLECTIONS} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Collections
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.SHOP}?sort=newest`} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 3: INFORMATION */}
          <div className="lg:col-span-2">
            <h3 className="font-tech text-[11px] font-bold text-[#61220F] border-b border-[#D9D9D9] pb-2">
              INFORMATION
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              <li>
                <Link to={ROUTES.ABOUT} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  About
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SHIPPING_POLICY} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Shipping
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SHIPPING_POLICY} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Returns
                </Link>
              </li>
              <li>
                <Link to={ROUTES.PRIVACY} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to={ROUTES.TERMS} className="brutal-link text-[#1B0E0D] hover:text-[#C72A09]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 4: NEWSLETTER (Dark container + underline input + neon-green SEND) */}
          <div className="lg:col-span-4">
            <div className="bg-[#1B0E0D] p-6 text-[#E3E2DE] border border-[#1B0E0D]">
              <h3 className="font-tech text-[11px] font-bold text-[#31EF07]">
                NEWSLETTER // DISPATCH
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#E3E2DE]/75">
                Receive seasonal edition notes and archival release schedules.
              </p>

              <form onSubmit={handleSubscribe} noValidate className="mt-5 space-y-3">
                <div className="flex items-end gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== 'idle') setStatus('idle');
                    }}
                    placeholder="YOU@EXAMPLE.COM"
                    aria-label="Email address for newsletter"
                    className="h-10 flex-1 border-b border-[#E3E2DE]/40 bg-transparent px-1 font-tech text-xs text-[#E3E2DE] placeholder:text-[#E3E2DE]/45 focus:border-[#31EF07] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="h-10 bg-[#31EF07] px-5 font-tech text-[11px] font-bold text-[#1B0E0D] transition-colors duration-300 hover:bg-[#E3E2DE] cursor-pointer"
                  >
                    SEND
                  </button>
                </div>

                {status === 'error' && (
                  <p role="alert" className="text-xs text-[#ff8b73]">
                    {message}
                  </p>
                )}
                {status === 'success' && (
                  <p role="status" className="flex items-center gap-1.5 text-xs text-[#31EF07]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{message}</span>
                  </p>
                )}
              </form>

              <div className="mt-5 border-t border-[#E3E2DE]/15 pt-3 flex flex-wrap gap-4 font-tech text-[10px] text-[#E3E2DE]/70">
                <Link to={ROUTES.ACCOUNT} className="hover:text-[#31EF07] transition-colors">
                  ACCOUNT
                </Link>
                <Link to={ROUTES.ORDERS} className="hover:text-[#31EF07] transition-colors">
                  ORDERS
                </Link>
                <Link to={ROUTES.WISHLIST} className="hover:text-[#31EF07] transition-colors">
                  WISHLIST
                </Link>
                <Link to={ROUTES.CART} className="hover:text-[#31EF07] transition-colors">
                  CART
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM GHOST TYPOGRAPHY */}
        <div className="mt-14 border-t border-[#D9D9D9] pt-6">
          <p
            aria-hidden="true"
            className="font-editorial text-[11vw] sm:text-[9vw] lg:text-[8vw] font-bold uppercase leading-[0.82] tracking-[-0.04em] text-[#D9D9D9] select-none text-center whitespace-nowrap"
          >
            SHOPCENTRAL
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#D9D9D9] pt-5 font-tech text-[10px] text-[#594D4A] sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} SHOPCENTRAL // SEASON 04 ARCHIVE.</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to={ROUTES.PRIVACY} className="brutal-link hover:text-[#1B0E0D]">
                PRIVACY POLICY
              </Link>
              <Link to={ROUTES.TERMS} className="brutal-link hover:text-[#1B0E0D]">
                TERMS OF SERVICE
              </Link>
              <Link to={ROUTES.SHIPPING_POLICY} className="brutal-link hover:text-[#1B0E0D]">
                SHIPPING &amp; RETURNS
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
