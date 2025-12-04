import type { LogEntry } from '../types';
import { format } from 'date-fns';

class LoggerService {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 logs
  private listeners: ((logs: LogEntry[]) => void)[] = [];

  log(type: LogEntry['type'], action: string, details: any, requestId?: string, collectionId?: string) {
    const entry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type,
      action,
      details,
      requestId,
      collectionId,
      userId: this.getUserId(),
    };

    this.logs.unshift(entry); // Add to beginning
    
    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Notify listeners
    this.notifyListeners();

    // Also log to console in development
    if (import.meta.env.DEV) {
      const formattedTime = format(new Date(entry.timestamp), 'HH:mm:ss.SSS');
      console.log(`[${formattedTime}] [${type.toUpperCase()}] ${action}`, details);
    }

    // Persist to localStorage
    this.persistLogs();
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  getLogsByType(type: LogEntry['type']): LogEntry[] {
    return this.logs.filter(log => log.type === type);
  }

  getLogsByRequestId(requestId: string): LogEntry[] {
    return this.logs.filter(log => log.requestId === requestId);
  }

  clearLogs() {
    this.logs = [];
    this.notifyListeners();
    this.persistLogs();
  }

  subscribe(listener: (logs: LogEntry[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.logs]));
  }

  private persistLogs() {
    try {
      const logsToSave = this.logs.slice(0, 500); // Save last 500 to localStorage
      localStorage.setItem('api-ui-logs', JSON.stringify(logsToSave));
    } catch (error) {
      console.error('Failed to persist logs:', error);
    }
  }

  loadLogs() {
    try {
      const savedLogs = localStorage.getItem('api-ui-logs');
      if (savedLogs) {
        this.logs = JSON.parse(savedLogs);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  }

  private getUserId(): string {
    let userId = localStorage.getItem('api-ui-user-id');
    if (!userId) {
      userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('api-ui-user-id', userId);
    }
    return userId;
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

export const logger = new LoggerService();

