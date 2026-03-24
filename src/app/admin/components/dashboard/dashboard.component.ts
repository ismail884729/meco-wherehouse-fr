import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

interface StatCard {
  label: string;
  value: string | number;
  change: string;
  icon: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

interface ActivityLog {
  id: number;
  action: string;
  user: string;
  timestamp: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  statCards: StatCard[] = [];
  activityLogs: ActivityLog[] = [];
  systemHealth = 92;
  uptime = 99.98;
  lastBackup = '2024-03-24T08:15:00Z';

  constructor() {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadActivityLogs();
  }

  loadDashboardData(): void {
    this.statCards = [
      {
        label: 'Total Users',
        value: 156,
        change: '+12 this month',
        icon: '👥',
        trend: 'up',
        color: 'blue',
      },
      {
        label: 'Warehouses',
        value: 6,
        change: '5 active',
        icon: '🏭',
        trend: 'stable',
        color: 'purple',
      },
      {
        label: 'Inventory Items',
        value: 2847,
        change: '+156 last week',
        icon: '📦',
        trend: 'up',
        color: 'green',
      },
      {
        label: 'Pending Orders',
        value: 23,
        change: '-5 from yesterday',
        icon: '📊',
        trend: 'down',
        color: 'orange',
      },
    ];
  }

  loadActivityLogs(): void {
    this.activityLogs = [
      {
        id: 1,
        action: 'New user registered',
        user: 'Admin',
        timestamp: '2024-03-24T14:30:00Z',
        icon: '👤',
      },
      {
        id: 2,
        action: 'Warehouse inventory updated',
        user: 'John Hassan',
        timestamp: '2024-03-24T13:15:00Z',
        icon: '📦',
      },
      {
        id: 3,
        action: 'System backup completed',
        user: 'System',
        timestamp: '2024-03-24T08:00:00Z',
        icon: '💾',
      },
      {
        id: 4,
        action: 'Low stock alert triggered',
        user: 'System',
        timestamp: '2024-03-24T07:45:00Z',
        icon: '⚠️',
      },
      {
        id: 5,
        action: 'User access granted',
        user: 'Admin',
        timestamp: '2024-03-23T16:20:00Z',
        icon: '🔓',
      },
      {
        id: 6,
        action: 'Settings updated',
        user: 'Sarah Johnson',
        timestamp: '2024-03-23T14:10:00Z',
        icon: '⚙️',
      },
    ];
  }

  getTimeAgo(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }

  getSystemHealthColor(): string {
    if (this.systemHealth >= 90) return 'health-excellent';
    if (this.systemHealth >= 70) return 'health-good';
    if (this.systemHealth >= 50) return 'health-fair';
    return 'health-poor';
  }

  getUptimeStatus(): string {
    if (this.uptime >= 99.9) return '✅ Excellent';
    if (this.uptime >= 99) return '⚠️ Good';
    return '❌ Issues detected';
  }

  getStatCardClass(card: StatCard): string {
    return `stat-card--${card.color}`;
  }

  getLastBackupTime(): string {
    return this.getTimeAgo(this.lastBackup);
  }
}
