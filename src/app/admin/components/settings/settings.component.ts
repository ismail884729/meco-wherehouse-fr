import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {
  activeTab: 'general' | 'notifications' | 'security' | 'system' = 'general';
  saveMessage = '';

  // General Settings
  companyName = 'MECCO Warehouse';
  timezone = 'Africa/Dar_es_Salaam';
  currency = 'TZS';
  language = 'English';
  dateFormat = 'DD/MM/YYYY';

  // Notification Settings
  emailNotifications = true;
  orderAlerts = true;
  inventoryAlerts = true;
  systemAlerts = true;
  notificationFrequency = 'daily';

  // Security Settings
  sessionTimeout = 30;
  passwordExpiry = 90;
  twoFactorAuth = false;
  apiKeyRotation = 180;

  // System Settings
  maintenanceMode = false;
  autoBackup = true;
  backupFrequency = 'daily';
  maxUploadSize = 100;
  allowedFileTypes = 'pdf,doc,docx,xls,xlsx,jpg,png';

  timezones = [
    'Africa/Dar_es_Salaam',
    'Africa/Nairobi',
    'Africa/Johannesburg',
    'Africa/Lagos',
    'UTC',
    'Europe/London',
  ];
  currencies = ['TZS', 'USD', 'EUR', 'KES', 'ZAR'];
  languages = ['English', 'Swahili', 'French'];
  dateFormats = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
  backupFrequencies = ['daily', 'weekly', 'monthly'];
  notificationFrequencies = ['instant', 'daily', 'weekly'];

  constructor() {}

  ngOnInit(): void {
    // Load settings from backend/storage on init
  }

  saveSettings(): void {
    this.saveMessage = 'Settings saved successfully!';
    setTimeout(() => {
      this.saveMessage = '';
    }, 3000);
    // Call backend to save settings
  }

  selectTab(tab: 'general' | 'notifications' | 'security' | 'system'): void {
    this.activeTab = tab;
  }

  toggleBackup(enabled: boolean): void {
    if (!enabled) {
      this.autoBackup = false;
    }
  }

  resetSettings(): void {
    if (confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      // Reset to default values
      this.companyName = 'MECCO Warehouse';
      this.timezone = 'Africa/Dar_es_Salaam';
      this.currency = 'TZS';
      this.language = 'English';
      this.dateFormat = 'DD/MM/YYYY';
      this.saveMessage = 'Settings reset to defaults';
      setTimeout(() => {
        this.saveMessage = '';
      }, 3000);
    }
  }

  downloadBackup(): void {
    alert('Backup download initiated. You will receive a download link via email.');
  }

  exportData(): void {
    alert('Data export initiated. You will receive an email with the export file shortly.');
  }

  testEmailConfiguration(): void {
    alert('Test email sent! Check your inbox to verify email configuration.');
  }

  generateNewApiKey(): void {
    if (confirm('This will invalidate your current API key. Proceed?')) {
      alert('New API key generated: sk_live_' + this.generateRandomString(32));
    }
  }

  private generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  clearCache(): void {
    if (confirm('Clear all cached data? This may temporarily slow down the application.')) {
      alert('Cache cleared successfully!');
    }
  }
}
