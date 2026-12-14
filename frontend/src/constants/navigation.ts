import { ROUTES } from './routes';

export interface NavItem {
  label: string;
  to: string;
  hasDropdown?: boolean;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: ROUTES.HOME },
  { label: 'Shop', to: ROUTES.SHOP },
  { label: 'Categories', to: ROUTES.CATEGORIES, hasDropdown: true },
  { label: 'Collections', to: ROUTES.COLLECTIONS },
  { label: 'About', to: ROUTES.ABOUT },
];

export const CATEGORY_MENU_ITEMS = [
  { name: 'Fashion', slug: 'fashion', tagline: 'Tailored silhouettes & natural textiles' },
  { name: 'Electronics', slug: 'electronics', tagline: 'Tactile audio & desk hardware' },
  { name: 'Home & Living', slug: 'home-living', tagline: 'Stoneware, linen & quiet objects' },
  { name: 'Beauty', slug: 'beauty', tagline: 'Botanical skincare & daily rituals' },
  { name: 'Accessories', slug: 'accessories', tagline: 'Full-grain leather & timepieces' },
  { name: 'Lifestyle', slug: 'lifestyle', tagline: 'Carry goods & mindful essentials' },
];
