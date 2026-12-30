import React from 'react';
export {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Briefcase, Clock, Globe,
  GraduationCap, MapPin, Moon, Palette, Phone, Plus, Printer, Sun, Trophy, X,
  Calendar as CalendarBlank, Share2 as ShareIcon, Link2 as LinkIcon, Check as CheckIcon, Send as TelegramIcon, CheckCircle2 as CheckCircle, Download as DownloadSimple,
  Mail as EnvelopeSimple, GitBranch as GithubLogo, Menu as List,
  Sparkles as Sparkle, MessageCircle as WhatsappLogo,
  Newspaper as Article, BarChart3 as ChartBar, Settings as GearSix, Home as House,
  Lock as LockKey, LogOut as SignOut, Trash2 as Trash, Upload as UploadSimple,
  CircleUserRound as UserCircle, Image as ImageSquare
} from 'lucide-react';

const brand = (path) => function BrandIcon({ size = 24, ...props }) {
  return React.createElement('svg', { width:size, height:size, viewBox:'0 0 24 24', fill:'currentColor', 'aria-hidden':true, ...props },
    React.createElement('path', { d:path }));
};
export const FacebookLogo = brand('M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z');
export const LinkedinLogo = brand('M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.09h4.56V23H.22zM8.34 8.09h4.37v2.04h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 7v8.24h-4.55v-7.3c0-1.74-.03-3.99-2.43-3.99-2.44 0-2.81 1.9-2.81 3.86V23H8.34z');

export const XLogo = brand('M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.2l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z');
export const PinterestLogo = brand('M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 .1-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.8 0-2.5-1.8-4.3-4.4-4.3a4.6 4.6 0 0 0-4.8 4.6c0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.2-.6-2-2.3-2-3.8 0-3.1 2.2-5.9 6.5-5.9 3.4 0 6 2.4 6 5.7 0 3.4-2.1 6.1-5.1 6.1-1 0-1.9-.5-2.2-1.1l-.6 2.3c-.2.8-.8 1.9-1.2 2.5A10 10 0 1 0 12 2z');
export const RedditLogo = brand('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm5.5 11.1c.1.3.1.6.1.9 0 2.5-2.5 4.5-5.6 4.5s-5.6-2-5.6-4.5c0-.3 0-.6.1-.9a1.7 1.7 0 1 1 1.3-2.7c1.1-.8 2.6-1.3 4.2-1.3.2 0 .5 0 .7.1l.9-3.2c.1-.3.4-.5.7-.4l2.3.5a1.2 1.2 0 1 1 .3 1.1l-2-.4-.8 2.7c1.2.2 2.3.7 3.1 1.4a1.7 1.7 0 1 1 1.3 2.2zM9.4 15.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zm5.2 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zm-5 .9c.2.9 1.2 1.5 2.4 1.5s2.2-.6 2.4-1.5c0-.2-.1-.3-.3-.3-.1 0-.3.1-.4.2-.4.5-1 .8-1.7.8s-1.3-.3-1.7-.8c-.1-.1-.3-.2-.4-.2-.2 0-.3.1-.3.3z');
export { Pencil, CalendarClock, ArrowLeft, Save } from 'lucide-react';
