import {
  FingerPrintIcon,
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

export default navigation;
