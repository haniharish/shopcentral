import { APP_CONFIG } from '@/constants';
import { formatCurrency } from '@/utils';
import { Breadcrumbs } from '@/components/navigation';

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'shipping';
}

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How ShopCentral handles customer account, cart, and order information.',
    sections: [
      {
        heading: '1. Information Collected',
        body: 'ShopCentral stores only the information required to process orders, maintain account profiles, and deliver shipping notifications once integrated with the backend service.',
      },
      {
        heading: '2. Browser Storage & Demo Mode',
        body: 'In local preview mode, cart items and wishlist selections are stored in browser storage for convenience. Sensitive payment credentials are never stored in the browser.',
      },
      {
        heading: '3. Security & Access Control',
        body: 'Account routes and administrative consoles enforce authenticated session checks and backend role validation.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Guidelines governing storefront browsing, ordering, and account usage.',
    sections: [
      {
        heading: '1. Pricing & Availability',
        body: 'Product availability and pricing displayed on ShopCentral are synchronized with authoritative server inventory during checkout.',
      },
      {
        heading: '2. Order Confirmation',
        body: 'An order is confirmed only after backend validation verifies item stock and records an authoritative order number.',
      },
      {
        heading: '3. Acceptable Use',
        body: 'Accounts are intended for personal or authorized merchant administration use in accordance with platform policies.',
      },
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    subtitle: 'Transparent dispatch timelines and return expectations.',
    sections: [
      {
        heading: '1. Dispatch & Delivery',
        body: `Orders over ${formatCurrency(APP_CONFIG.freeShippingThreshold)} qualify for complimentary standard shipping in demo configuration. Express delivery options are available at checkout.`,
      },
      {
        heading: '2. Order Tracking',
        body: 'Customers can monitor order status transitions from confirmation through delivery inside the My Orders portal.',
      },
      {
        heading: '3. Returns Placeholder',
        body: 'Unopened items in original packaging are eligible for return review within 30 days of delivery once merchant return workflows are connected.',
      },
    ],
  },
};

export function LegalPage({ type }: LegalPageProps) {
  const doc = LEGAL_CONTENT[type];

  return (
    <section className="container-editorial py-12 lg:py-16">
      <Breadcrumbs items={[{ label: doc.title }]} />
      <div className="mt-8 max-w-3xl">
        <h1 className="font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
          {doc.title}
        </h1>
        <p className="mt-3 text-base text-[var(--color-muted-text)]">{doc.subtitle}</p>

        <div className="mt-10 space-y-8 border-t border-[var(--color-border)] pt-8">
          {doc.sections.map((sec) => (
            <article key={sec.heading} className="space-y-2">
              <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-dark-text)]/85">{sec.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
