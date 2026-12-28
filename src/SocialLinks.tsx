import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTelegram, FaWhatsapp, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { SiGooglemaps } from 'react-icons/si';
import type { Content } from './content';

/** Logos appear only for links that are filled in. */
export function SocialLinks({ settings, map, whatsapp }: { settings: Content['settings']; map: string; whatsapp: string }) {
  const links = [
    { name: 'Instagram', url: settings.instagram, icon: <FaInstagram /> }, { name: 'Facebook', url: settings.facebook, icon: <FaFacebookF /> },
    { name: 'WhatsApp', url: whatsapp, icon: <FaWhatsapp /> }, { name: 'Google Maps', url: map, icon: <SiGooglemaps /> },
    { name: 'YouTube', url: settings.youtube, icon: <FaYoutube /> }, { name: 'X', url: settings.x, icon: <FaXTwitter /> },
    { name: 'LinkedIn', url: settings.linkedin, icon: <FaLinkedinIn /> }, { name: 'Telegram', url: settings.telegram, icon: <FaTelegram /> },
  ];
  return (
    <ul className="social flex flex-wrap gap-2.5">
      {links.filter((l) => l.url).map((l) => (
        <li key={l.name}><a href={l.url} target="_blank" rel="noopener" aria-label={l.name} title={l.name} className="w-11 h-11 rounded-full border border-white/25 bg-black/40 text-[19px] flex items-center justify-center hover:bg-[var(--accent)] hover:text-black hover:border-[var(--accent)] transition-colors">{l.icon}</a></li>
      ))}
    </ul>
  );
}
