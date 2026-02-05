import { LucideIcon } from 'lucide-react';

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface NavSubItem {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  items: NavSubItem[];
}

export interface NavItem {
  label: string;
  href?: string;
  dropdown?: NavSubItem[];
  groups?: NavGroup[];
}

export interface StatItem {
  value: string;
  label: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}