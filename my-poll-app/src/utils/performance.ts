// src/utils/performance.ts
import React from 'react';

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  url: string;
  userAgent: string;
}

interface ApiCall {
  url: string;
  method: string;
  duration: number;
  status: number;
  timestamp: number;
  success: boolean;
}

interface UserInteraction {
  type: 'click' | 'vote' | 'refresh' | 'error';
  element?: string;
  timestamp: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private apiCalls: ApiCall[] = [];
  private interactions: UserInteraction[] = [];
  private isEnabled: boolean;

  constructor() {
    this.isEnabled = process.env.NODE_ENV === 'production' || 
                     process.env.REACT_APP_ENABLE_PERFORMANCE_MONITORING === 'true';
    
    if (this.isEnabled) {
      this.initializeMonitoring();
    }
  }

  private initializeMonitoring(): void {
    // Monitor Core Web Vitals
    this.observeWebVitals();
    
    // Monitor API performance
    this.interceptFetch();
    
    // Monitor user interactions
    this.trackUserInteractions();
    
    // Send metrics periodically
    this.scheduleMetricsSending();
  }

  private observeWebVitals(): void {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'largest-contentful-paint') {
              this.recordMetric('LCP', entry.startTime);
            }
          }
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        console.warn('LCP observation failed:', e);
      }

      // First Input Delay (FID)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'first-input') {
              const fidEntry = entry as any;
              this.recordMetric('FID', fidEntry.processingStart - fidEntry.startTime);
            }
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        console.warn('FID observation failed:', e);
      }

      // Cumulative Layout Shift (CLS)
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });

        // Record CLS when page is hidden
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            this.recordMetric('CLS', clsValue);
          }
        });
      } catch (e) {
        console.warn('CLS observation failed:', e);
      }
    }

    // Time to First Byte (TTFB)
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        this.recordMetric('TTFB', navigation.responseStart - navigation.requestStart);
        this.recordMetric('Load Time', navigation.loadEventEnd - navigation.startTime);
        this.recordMetric('DOM Content Loaded', navigation.domContentLoadedEventEnd - navigation.startTime);
      }
    });
  }

  private interceptFetch(): void {
    const originalFetch = window.fetch;
    
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const url = args[0].toString();
      const method = (args[1]?.method || 'GET').toUpperCase();
      
      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - startTime;
        
        this.recordApiCall({
          url,
          method,
          duration,
          status: response.status,
          timestamp: Date.now(),
          success: response.ok,
        });
        
        return response;
      } catch (error) {
        const duration = performance.now() - startTime;
        
        this.recordApiCall({
          url,
          method,
          duration,
          status: 0,
          timestamp: Date.now(),
          success: false,
        });
        
        throw error;
      }
    };
  }

  private trackUserInteractions(): void {
    // Track clicks
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const elementInfo = this.getElementInfo(target);
      
      this.recordInteraction({
        type: 'click',
        element: elementInfo,
        timestamp: Date.now(),
      });
    });

    // Track vote actions specifically
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.classList.contains('vote-button') || target.closest('.vote-button')) {
        this.recordInteraction({
          type: 'vote',
          element: 'vote-button',
          timestamp: Date.now(),
          metadata: {
            buttonText: target.textContent?.trim(),
          },
        });
      }
    });
  }

  private getElementInfo(element: HTMLElement): string {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const classes = element.className ? `.${element.className.replace(/\s+/g, '.')}` : '';
    const text = element.textContent?.trim().substring(0, 50) || '';
    
    return `${tag}${id}${classes}${text ? ` "${text}"` : ''}`;
  }

  private scheduleMetricsSending(): void {
    // Send metrics every 30 seconds
    setInterval(() => {
      this.sendMetrics();
    }, 30000);

    // Send metrics when page is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.sendMetrics();
      }
    });

    // Send metrics before page unload
    window.addEventListener('beforeunload', () => {
      this.sendMetrics();
    });
  }

  public recordMetric(name: string, value: number): void {
    if (!this.isEnabled) return;

    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    this.metrics.push(metric);
    
    // Log important metrics to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`📊 Performance: ${name} = ${value.toFixed(2)}ms`);
    }
  }

  public recordApiCall(call: ApiCall): void {
    if (!this.isEnabled) return;

    this.apiCalls.push(call);
    
    // Log slow API calls
    if (call.duration > 2000) {
      console.warn(`🐌 Slow API call: ${call.method} ${call.url} took ${call.duration.toFixed(2)}ms`);
    }
  }

  public recordInteraction(interaction: UserInteraction): void {
    if (!this.isEnabled) return;

    this.interactions.push(interaction);
  }

  public startTimer(name: string): () => number {
    const startTime = performance.now();
    
    return () => {
      const duration = performance.now() - startTime;
      this.recordMetric(name, duration);
      return duration;
    };
  }

  private async sendMetrics(): Promise<void> {
    if (!this.isEnabled || this.metrics.length === 0) return;

    const payload = {
      metrics: [...this.metrics],
      apiCalls: [...this.apiCalls],
      interactions: [...this.interactions],
      sessionInfo: {
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
        connection: (navigator as any).connection ? {
          effectiveType: (navigator as any).connection.effectiveType,
          downlink: (navigator as any).connection.downlink,
        } : null,
      },
    };

    try {
      // In production, send to your analytics endpoint
      if (process.env.REACT_APP_ANALYTICS_ENDPOINT) {
        await fetch(process.env.REACT_APP_ANALYTICS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
      
      // Clear sent metrics
      this.metrics = [];
      this.apiCalls = [];
      this.interactions = [];
      
    } catch (error) {
      console.warn('Failed to send performance metrics:', error);
    }
  }

  public getMetricsSummary(): any {
    const summary = {
      webVitals: {} as Record<string, number>,
      apiPerformance: {
        averageResponseTime: 0,
        successRate: 0,
        totalCalls: this.apiCalls.length,
      },
      userActivity: {
        totalInteractions: this.interactions.length,
        clickCount: this.interactions.filter(i => i.type === 'click').length,
        voteCount: this.interactions.filter(i => i.type === 'vote').length,
      },
    };

    // Aggregate Web Vitals
    this.metrics.forEach(metric => {
      if (['LCP', 'FID', 'CLS', 'TTFB'].includes(metric.name)) {
        summary.webVitals[metric.name] = metric.value;
      }
    });

    // Calculate API performance
    if (this.apiCalls.length > 0) {
      const totalDuration = this.apiCalls.reduce((sum, call) => sum + call.duration, 0);
      const successfulCalls = this.apiCalls.filter(call => call.success).length;
      
      summary.apiPerformance.averageResponseTime = totalDuration / this.apiCalls.length;
      summary.apiPerformance.successRate = (successfulCalls / this.apiCalls.length) * 100;
    }

    return summary;
  }

  public enable(): void {
    this.isEnabled = true;
    this.initializeMonitoring();
  }

  public disable(): void {
    this.isEnabled = false;
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Utility functions for common measurements
export const measureComponentRender = (componentName: string) => {
  return performanceMonitor.startTimer(`Component Render: ${componentName}`);
};

export const measureApiCall = (endpoint: string) => {
  return performanceMonitor.startTimer(`API Call: ${endpoint}`);
};

export const measureUserAction = (actionName: string) => {
  return performanceMonitor.startTimer(`User Action: ${actionName}`);
};

// React hook for measuring component performance
export const usePerformanceMonitor = (componentName: string) => {
  const [renderTime, setRenderTime] = React.useState<number | null>(null);
  
  React.useEffect(() => {
    const stopTimer = measureComponentRender(componentName);
    
    return () => {
      const duration = stopTimer();
      setRenderTime(duration);
    };
  }, [componentName]);
  
  return renderTime;
};

// Export types for external use
export type { PerformanceMetric, ApiCall, UserInteraction };