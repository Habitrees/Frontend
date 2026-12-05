// Vite resolves these local imports at build time. Missing source files cause a
// build failure rather than invisible 404 icons when /public assets are moved.
// All UI icons are the original SVG assets from the supplied Figma Make code.
import notificationImage from '../assets/icons/desktop/ebffe.svg';
import brandMarkImage from '../assets/icons/desktop/73806.svg';
import sortChevronImage from '../assets/icons/desktop/2481a.svg';
import menuImage from '../assets/icons/desktop/a5f59.svg';

export const decorativeAssets = {
  notification: notificationImage,
  brandMark: brandMarkImage,
  sortChevron: sortChevronImage,
  menu: menuImage,
} as const;
