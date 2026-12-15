import {
  CreditCardIcon,
  FingerPrintIcon,
  SearchIcon,
  HomeIcon,
  PaperClipIcon,
  StarIcon,
} from "@heroicons/react/outline";

const navigation = [
  { name: "Dashboard", href: "/", icon: HomeIcon },
  { name: "Favorites", href: "/favorites", icon: StarIcon },
  { name: "Passwords", href: "/passwords", icon: FingerPrintIcon },
  { name: "Notes", href: "/notes", icon: PaperClipIcon },
];

export const demoNavigation = [
  ...navigation,
  { name: "Wallet", href: "/wallet", icon: CreditCardIcon },
  { name: "Search", href: "/search", icon: SearchIcon },
];

export default navigation;
