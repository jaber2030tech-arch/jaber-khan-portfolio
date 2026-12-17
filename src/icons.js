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
