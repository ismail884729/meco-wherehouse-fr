import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

/* ─── Interfaces ─────────────────────────────────────────── */

export interface HeroKpi {
  value: string;
  label: string;
  pct: number;
  color: string;
}

export interface QuickStat {
  value: string;
  label: string;
  delta: number;
  icon: string;
}

export interface WarehouseLocation {
  name: string;
  address: string;
  size: string;
  status: 'Active' | 'Maintenance';
  capacity: number;
}

export interface HourRow {
  day: string;
  time: string;
  today: boolean;
}

export interface ContactItem {
  type: string;
  value: string;
  href: string;
  icon: string;
}

export interface ArrivalItem {
  name: string;
  qty: number;
  warehouse: string;
  ago: string;
  type: 'inbound' | 'express' | 'bulk';
}

export interface NewsItem {
  badge: string;
  type: 'notice' | 'promo' | 'update';
  date: string;
  title: string;
  body: string;
}

export interface SearchResult {
  sku: string;
  name: string;
  category: string;
  stock: string;
  level: 'high' | 'medium' | 'low';
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

/* ─── Component ──────────────────────────────────────────── */

@Component({
  selector: 'app-guest-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './guestdashboard.component.html',
  styleUrls: ['./guestdashboard.component.css'],
})
export class GuestDashboardComponent implements OnInit, OnDestroy {

  /* Header state */
  isScrolled = false;
  menuOpen   = false;

  /* Search state */
  searchQuery  = '';
  activeFilter = 'All';
  results: SearchResult[] = [];
  searched = false;

  /* Misc */
  year = new Date().getFullYear();

  /* ── Scroll listener ────────────────────────────────────── */
  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.isScrolled = window.scrollY > 56;
  }

  toggleMenu(): void { this.menuOpen = !this.menuOpen; }
  closeMenu(): void  { this.menuOpen = false; }

  /* ── Hero KPIs ──────────────────────────────────────────── */
  heroKpis: HeroKpi[] = [
    { value: '48,291', label: 'Items in Stock',    pct: 82, color: 'linear-gradient(90deg,#3b82f6,#1d4ed8)' },
    { value: '1,340',  label: 'Active Orders',     pct: 65, color: 'linear-gradient(90deg,#60a5fa,#2563eb)' },
    { value: '99.4%',  label: 'Fulfillment Rate',  pct: 99, color: 'linear-gradient(90deg,#34d399,#059669)' },
  ];

  /* ── Quick Stats ────────────────────────────────────────── */
  quickStats: QuickStat[] = [
    {
      value: '48,291', label: 'Total Items', delta: 4.2,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
      </svg>`,
    },
    {
      value: '342', label: 'Active Users', delta: 12.1,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>`,
    },
    {
      value: '127', label: 'New Arrivals', delta: 8.6,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="1" y="3" width="15" height="13"/>
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
        <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>`,
    },
    {
      value: '5', label: 'Facilities', delta: 0,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>`,
    },
    {
      value: '99.4%', label: 'Fulfillment', delta: 1.3,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>`,
    },
    {
      value: '1,340', label: 'Open Orders', delta: -2.1,
      icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
      </svg>`,
    },
  ];

  /* ── Locations ──────────────────────────────────────────── */
  locations: WarehouseLocation[] = [
    { name: 'Mecco Central Hub',    address: 'Industrial Zone A, Block 4, Zanzibar',       size: '42,000 m²', status: 'Active',      capacity: 78 },
    { name: 'Mecco North Facility', address: 'Logistics Park, North Wing, Zanzibar',       size: '28,500 m²', status: 'Active',      capacity: 62 },
    { name: 'Mecco South Depot',    address: 'Port Road, South Industrial Area',           size: '18,200 m²', status: 'Active',      capacity: 45 },
    { name: 'Mecco East Storage',   address: 'Free Trade Zone, East Sector, Zanzibar',     size: '31,000 m²', status: 'Maintenance', capacity: 91 },
    { name: 'Mecco West Terminal',  address: 'Airport Logistics District, West Zanzibar',  size: '22,800 m²', status: 'Active',      capacity: 55 },
  ];

  /* ── Hours ──────────────────────────────────────────────── */
  hours: HourRow[] = [
    { day: 'Monday',    time: '06:00 – 22:00', today: false },
    { day: 'Tuesday',   time: '06:00 – 22:00', today: false },
    { day: 'Wednesday', time: '06:00 – 22:00', today: false },
    { day: 'Thursday',  time: '06:00 – 22:00', today: false },
    { day: 'Friday',    time: '06:00 – 20:00', today: false },
    { day: 'Saturday',  time: '08:00 – 16:00', today: false },
    { day: 'Sunday',    time: 'Closed',         today: false },
  ];

  /* ── Contacts ───────────────────────────────────────────── */
  contacts: ContactItem[] = [
    {
      type: 'Main Office', value: '+255 24 223 4567', href: 'tel:+255242234567',
      icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.39 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
      </svg>`,
    },
    {
      type: 'General Email', value: 'info@meccowarehouse.com', href: 'mailto:info@meccowarehouse.com',
      icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>`,
    },
    {
      type: 'Support', value: 'support@meccowarehouse.com', href: 'mailto:support@meccowarehouse.com',
      icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>`,
    },
    {
      type: 'Emergency Line', value: '+255 24 999 0000', href: 'tel:+255249990000',
      icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>`,
    },
  ];

  /* ── Arrivals ───────────────────────────────────────────── */
  arrivals: ArrivalItem[] = [
    { name: 'Industrial Bearing Set A4',   qty: 240,  warehouse: 'Central Hub',    ago: '2 min ago',  type: 'express' },
    { name: 'Hydraulic Fluid 20 L Drums',  qty: 580,  warehouse: 'North Facility', ago: '18 min ago', type: 'bulk'    },
    { name: 'Electronic Control Units',    qty: 45,   warehouse: 'Central Hub',    ago: '34 min ago', type: 'inbound' },
    { name: 'Steel Pipe Fittings 3/4"',    qty: 1200, warehouse: 'South Depot',    ago: '1 hr ago',   type: 'bulk'    },
    { name: 'Safety Helmets EN 397',       qty: 300,  warehouse: 'West Terminal',  ago: '2 hr ago',   type: 'inbound' },
  ];

  /* ── News ───────────────────────────────────────────────── */
  news: NewsItem[] = [
    {
      badge: 'Notice', type: 'notice', date: 'March 16, 2026',
      title: 'North Facility Scheduled Maintenance',
      body: 'The Mecco North Facility will undergo scheduled infrastructure maintenance March 18–20. All urgent shipments will be rerouted automatically to Central Hub during this period.',
    },
    {
      badge: 'Promotion', type: 'promo', date: 'March 14, 2026',
      title: 'Q1 Storage Rate Reduction — 15% Off',
      body: 'Registered clients may now enjoy a 15% discount on long-term storage contracts signed before March 31st. Log in to your portal to claim this limited-time offer.',
    },
    {
      badge: 'Update', type: 'update', date: 'March 10, 2026',
      title: 'New Real-Time Tracking System Live',
      body: 'Our upgraded real-time inventory tracking system is now active across all 5 facilities. Shipments are updated every 2 minutes via the client portal.',
    },
  ];

  /* ── Search ─────────────────────────────────────────────── */
  filters = ['All', 'Electronics', 'Industrial', 'Safety', 'Fluid Systems', 'Packaging'];

  private catalogue: SearchResult[] = [
    { sku: 'MCO-4401', name: 'Industrial Bearing Set A4',    category: 'Industrial',    stock: 'In Stock (240)',    level: 'high'   },
    { sku: 'MCO-4402', name: 'Hydraulic Fluid 20 L Drum',   category: 'Fluid Systems', stock: 'In Stock (580)',    level: 'high'   },
    { sku: 'MCO-4410', name: 'Electronic Control Unit ECU-7',category: 'Electronics',   stock: 'Low Stock (12)',    level: 'low'    },
    { sku: 'MCO-4415', name: 'Safety Helmet EN397 Class B', category: 'Safety',        stock: 'In Stock (300)',    level: 'high'   },
    { sku: 'MCO-4420', name: 'Steel Pipe Fitting 3/4"',     category: 'Industrial',    stock: 'In Stock (1200)',   level: 'high'   },
    { sku: 'MCO-4431', name: 'Circuit Breaker 32A 3-Phase', category: 'Electronics',   stock: 'Medium Stock (80)', level: 'medium' },
    { sku: 'MCO-4435', name: 'Packaging Foam Roll 2 m',     category: 'Packaging',     stock: 'In Stock (900)',    level: 'high'   },
    { sku: 'MCO-4440', name: 'High-Vis Safety Vest XL',     category: 'Safety',        stock: 'Low Stock (22)',    level: 'low'    },
    { sku: 'MCO-4445', name: 'Gear Pump GP-100',            category: 'Fluid Systems', stock: 'In Stock (65)',     level: 'medium' },
    { sku: 'MCO-4450', name: 'Corrugated Box 60×40×40 cm',  category: 'Packaging',     stock: 'In Stock (2000)',   level: 'high'   },
  ];

  setFilter(f: string): void {
    this.activeFilter = f;
    if (this.searched || this.searchQuery.trim()) { this.search(); }
  }

  onInput(): void {
    if (!this.searchQuery.trim()) { this.results = []; this.searched = false; }
  }

  search(): void {
    this.searched = true;
    const q = this.searchQuery.toLowerCase().trim();
    this.results = this.catalogue.filter(p => {
      const matchQ = !q || p.name.toLowerCase().includes(q)
                        || p.sku.toLowerCase().includes(q)
                        || p.category.toLowerCase().includes(q);
      const matchF = this.activeFilter === 'All' || p.category === this.activeFilter;
      return matchQ && matchF;
    });
  }

  /* ── Footer ─────────────────────────────────────────────── */
  footerCols: FooterColumn[] = [
    {
      title: 'Company',
      links: [
        { label: 'About Mecco',  href: '#' },
        { label: 'Our Facilities', href: '#locations' },
        { label: 'Careers',      href: '#' },
        { label: 'Press & Media',href: '#' },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'Storage Solutions',    href: '#' },
        { label: 'Logistics & Shipping', href: '#' },
        { label: 'Inventory Management', href: '#' },
        { label: 'Cold Chain Handling',  href: '#' },
      ],
    },
    {
      title: 'Legal & Support',
      links: [
        { label: 'FAQ',             href: '#' },
        { label: 'Privacy Policy',  href: '#' },
        { label: 'Terms of Service',href: '#' },
        { label: 'Cookie Policy',   href: '#' },
      ],
    },
  ];

  /* ── Lifecycle ──────────────────────────────────────────── */
  ngOnInit(): void {
    // Highlight today's row dynamically
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const today    = dayNames[new Date().getDay()];
    this.hours = this.hours.map(h => ({ ...h, today: h.day === today }));
  }

  ngOnDestroy(): void { /* nothing to clean */ }
}