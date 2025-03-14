import '../styles/content.css';

import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFunctions, httpsCallable, connectFunctionsEmulator, Functions } from 'firebase/functions';
import { functions, app, emailAnalysis } from '../utils/firebase-config';
import type { ProcessedEmail, EmailAnalysisResult } from '../types';
import { getStorage } from 'firebase/storage';

// Gmail API interface
interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    body: { data: string };
    parts?: Array<{ body: { data: string } }>;
  };
}

// Debug logging function
function debugLog(message: string, data?: any) {
  const prefix = '[Mailaid Debug]';
  console.log('%c' + prefix, 'background: #2196F3; color: white; padding: 2px 4px; border-radius: 2px;', message, data || '');
}

// Add immediate logging when the script loads
console.log('%c[Mailaid] Content script loaded', 'background: #4CAF50; color: white; padding: 4px; border-radius: 4px; font-weight: bold;');
debugLog('Content script initialization started');

// Update the RUNTIME_CONFIG
const RUNTIME_CONFIG = {
  environment: {
    isDevelopment: window.location.hostname === 'localhost' || window.location.hostname.includes('dev'),
    buildTime: new Date().toISOString()
  },
  settings: {
    healthCheck: {
      interval: 60000,
      retries: 3,
      retryDelay: 2000,
      timeout: 10000
    }
  }
};

// Update the CONFIG implementation
const CONFIG = (function() {
  try {
    const windowConfig = (window as any).__MAILAID_CONFIG__ || {};
    return {
      ...RUNTIME_CONFIG,
      ...windowConfig,
      settings: {
        ...RUNTIME_CONFIG.settings,
        ...(windowConfig.settings || {})
      }
    };
  } catch (error) {
    console.error('Failed to load custom config, using defaults:', error);
    return RUNTIME_CONFIG;
  }
})();

debugLog('Using Firebase configuration from centralized config');

// Initialize Firebase functions
const analyzeEmail = httpsCallable(functions, 'email-analyze');
const updateKnowledgeBase = httpsCallable(functions, 'update-knowledge-base');

// Add a new type for health check response
interface HealthCheckResponse {
  status: 'ok' | 'error';
  timestamp: number;
}

// Add this before the GmailUI class
class HealthCheck {
  private static instance: HealthCheck | null = null;
  private healthStatus: {
    firebase: boolean;
    gmail: boolean;
    network: boolean;
    ui: boolean;
  } = {
    firebase: false,
    gmail: false,
    network: false,
    ui: false,
  };

  private constructor() {}

  static getInstance(): HealthCheck {
    if (!HealthCheck.instance) {
      HealthCheck.instance = new HealthCheck();
    }
    return HealthCheck.instance;
  }

  async checkFirebase(): Promise<boolean> {
    try {
      // First try a simple test of Firebase initialization
      if (!app || !functions) {
        debugLog('Firebase health check failed: Firebase not properly initialized');
        this.healthStatus.firebase = false;
        return false;
      }

      // Create a lightweight health check function
      const healthCheck = httpsCallable<void, HealthCheckResponse>(
        functions, 
        'healthCheck'
      );

      // Attempt the health check with proper error handling
      try {
        const result = await healthCheck();
        const isHealthy = result.data.status === 'ok';
        this.healthStatus.firebase = isHealthy;
        debugLog('Firebase health check:', isHealthy ? 'passed' : 'failed');
        return isHealthy;
      } catch (error) {
        // If we get a CORS error or any other error during development, consider Firebase healthy if initialized
        if (process.env.NODE_ENV === 'development') {
          debugLog('Development mode: Bypassing Firebase health check failure');
          this.healthStatus.firebase = true;
          return true;
        }
        
        debugLog('Firebase health check failed:', error instanceof Error ? error.message : 'Unknown error');
        this.healthStatus.firebase = false;
        return false;
      }
    } catch (error) {
      debugLog('Firebase health check error:', error instanceof Error ? error.message : 'Unknown error');
      this.healthStatus.firebase = false;
      return false;
    }
  }

  checkGmail(): boolean {
    const requiredElements = [
      '[role="main"]',
      '[role="complementary"]',
      '.aeH'  // Gmail's main container
    ];
    
    const allPresent = requiredElements.every(selector => {
      const element = document.querySelector(selector);
      return !!element;
    });
    
    this.healthStatus.gmail = allPresent;
    debugLog('Gmail DOM check:', allPresent ? 'passed' : 'failed');
    return allPresent;
  }

  async checkNetwork(): Promise<boolean> {
    try {
      const response = await fetch('https://www.google.com/favicon.ico', {
        mode: 'no-cors',
        cache: 'no-cache'
      });
      this.healthStatus.network = true;
      debugLog('Network connectivity check passed');
      return true;
    } catch (error) {
      console.error('Network connectivity check failed:', error);
      this.healthStatus.network = false;
      return false;
    }
  }

  checkUI(): boolean {
    const ui = document.getElementById('mailaid');
    if (!ui) {
      this.healthStatus.ui = false;
      debugLog('UI check failed: Mailaid container not found');
      return false;
    }

    const requiredElements = ['mailaid-sidebar', 'mailaid-modal-overlay'];
    const allPresent = requiredElements.every(className => {
      const element = ui.querySelector(`.${className}`);
      return !!element;
    });

    this.healthStatus.ui = allPresent;
    debugLog('UI integrity check:', allPresent ? 'passed' : 'failed');
    return allPresent;
  }

  async initializeChecks(): Promise<boolean> {
    try {
      debugLog('Starting initialization checks...');
      
      // Check network first
      const networkOk = await this.checkNetwork();
      if (!networkOk) {
        debugLog('Network check failed during initialization');
        return false;
      }

      // Check Gmail DOM elements
      const gmailOk = this.checkGmail();
      if (!gmailOk) {
        debugLog('Gmail DOM check failed during initialization');
        return false;
      }

      // Check Firebase last since it might have CORS issues
      const firebaseOk = await this.checkFirebase();
      if (!firebaseOk) {
        debugLog('Firebase check failed during initialization');
        // Don't fail initialization if only Firebase health check fails
        // as long as Firebase is initialized
        if (app && functions) {
          debugLog('Firebase is initialized but health check failed, continuing anyway');
          return true;
        }
        return false;
      }

      return true;
    } catch (error) {
      debugLog('Health check initialization failed:', error instanceof Error ? error.message : 'Unknown error');
      return false;
    }
  }

  async runAllChecks(): Promise<boolean> {
    debugLog('Running all health checks...');
    
    try {
      // Run network check first
      const networkOk = await this.checkNetwork().catch(() => false);
      if (!networkOk) {
        debugLog('Network check failed during periodic check');
        return false;
      }

      // Run Firebase check with fallback
      const firebaseOk = await this.checkFirebase().catch(() => {
        // If Firebase check fails but Firebase is initialized, consider it ok
        return !!(app && functions);
      });

      const domChecks = [
        this.checkGmail(),
        this.checkUI()
      ];

      const allPassed = [networkOk, firebaseOk, ...domChecks].every(result => result);
      debugLog('Health check results:', this.healthStatus);
      
      return allPassed;
    } catch (error) {
      debugLog('Error during health checks:', error instanceof Error ? error.message : 'Unknown error');
      return false;
    }
  }

  getStatus(): typeof this.healthStatus {
    return { ...this.healthStatus };
  }
}

// Modify the GmailUI class constructor
class GmailUI {
  private container: HTMLDivElement | null = null;
  private sidebar: HTMLDivElement | null = null;
  private modalOverlay: HTMLDivElement | null = null;
  private modal: HTMLDivElement | null = null;
  private static instance: GmailUI | null = null;
  private progressSteps = [
    'Initializing Mailaid...',
    'Setting up email observer...',
    'Connecting to backend...',
    'Ready to analyze emails!'
  ];
  private currentStep = 0;

  private constructor() {
    // Bind methods to this instance
    this.injectIntoGmail = this.injectIntoGmail.bind(this);
    this.initializeWithChecks();
  }

  static getInstance(): GmailUI {
    if (!GmailUI.instance) {
      GmailUI.instance = new GmailUI();
    }
    return GmailUI.instance;
  }

  private async initializeWithChecks() {
    try {
      const healthCheck = HealthCheck.getInstance();
      
      // Run initial health checks
      const checksOk = await healthCheck.initializeChecks();
      if (!checksOk) {
        this.updateProgress(0, 'error', 'Health checks failed during initialization');
        return;
      }

      // Initialize UI
      this.initializeUI();

      // Attach event listeners
      this.attachEventListeners();

      // Schedule periodic health checks
      this.startHealthCheckInterval();

      // Update progress to success
      this.updateProgress(3, 'success', 'Ready to analyze emails!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Mailaid: Initialization failed:', errorMessage);
      this.updateProgress(0, 'error', `Initialization failed: ${errorMessage}`);
    }
  }

  private startHealthCheckInterval() {
    let consecutiveFailures = 0;
    let intervalId: number | null = null;
    
    const runHealthCheck = async () => {
      try {
        const healthCheck = HealthCheck.getInstance();
        const status = await healthCheck.runAllChecks();
        
        if (!status) {
          consecutiveFailures++;
          const healthStatus = healthCheck.getStatus();
          
          if (consecutiveFailures >= CONFIG.settings.healthCheck.retries) {
            // Map health status to user-friendly messages
            const errorMessages = {
              network: 'Network connection lost',
              firebase: 'Firebase connection lost',
              gmail: 'Gmail interface changed',
              ui: 'UI integrity compromised'
            };

            // Find first failed check and show its message
            for (const [check, message] of Object.entries(errorMessages)) {
              if (!healthStatus[check as keyof typeof healthStatus]) {
                this.updateProgress(2, 'error', message);
                break;
              }
            }

            // Clear interval after max retries
            if (intervalId) {
              clearInterval(intervalId);
              intervalId = null;
            }
          } else {
            // Retry with exponential backoff
            const delay = CONFIG.settings.healthCheck.retryDelay * Math.pow(2, consecutiveFailures - 1);
            setTimeout(runHealthCheck, delay);
          }
        } else {
          consecutiveFailures = 0;
        }
      } catch (error) {
        debugLog('Health check interval error:', error instanceof Error ? error.message : 'Unknown error');
      }
    };

    // Start the interval
    intervalId = window.setInterval(runHealthCheck, CONFIG.settings.healthCheck.interval);
  }

  private updateProgress(step: number, status: 'loading' | 'success' | 'error' = 'loading', message?: string) {
    if (!this.sidebar) return;

    const steps = this.progressSteps.map((text, index) => {
      if (index < step) {
        return `<div class="progress-step completed">
          <span class="step-icon">✓</span>
          <span class="step-text">${text}</span>
        </div>`;
      } else if (index === step) {
        const icon = status === 'loading' ? '⟳' : status === 'success' ? '✓' : '✗';
        return `<div class="progress-step current ${status}">
          <span class="step-icon">${icon}</span>
          <span class="step-text">${message || text}</span>
        </div>`;
      } else {
        return `<div class="progress-step">
          <span class="step-icon">○</span>
          <span class="step-text">${text}</span>
        </div>`;
      }
    }).join('');

    this.sidebar.innerHTML = `
      <div class="mailaid-section">
        <h3>Mailaid Setup Progress</h3>
        <div class="progress-steps">
          ${steps}
        </div>
      </div>
    `;

    console.log(`Mailaid: ${message || this.progressSteps[step]}`);
  }

  private initializeUI() {
    try {
      debugLog('Starting UI initialization');
      
      // Create main container
      this.container = document.createElement('div');
      this.container.id = 'mailaid';
      this.container.className = 'mailaid-container';
      debugLog('Created main container');

      // Create sidebar
      this.sidebar = document.createElement('div');
      this.sidebar.className = 'mailaid-sidebar';
      this.container.appendChild(this.sidebar);
      debugLog('Created sidebar');

      // Create modal overlay
      this.modalOverlay = document.createElement('div');
      this.modalOverlay.className = 'mailaid-modal-overlay';
      document.body.appendChild(this.modalOverlay);
      debugLog('Created modal overlay');

      // Create modal
      this.modal = document.createElement('div');
      this.modal.className = 'mailaid-modal';
      this.modalOverlay.appendChild(this.modal);
      debugLog('Created modal');

      // Add close button to modal
      const closeButton = document.createElement('button');
      closeButton.className = 'mailaid-modal-close';
      closeButton.innerHTML = '×';
      closeButton.onclick = () => this.closeModal();
      this.modal.appendChild(closeButton);

      // Show initial progress
      this.updateProgress(0);
      debugLog('Initial progress set');

      // Force immediate injection
      this.injectIntoGmail();
    } catch (error) {
      console.error('Mailaid: Error initializing UI:', error);
      this.updateProgress(0, 'error', 'Failed to initialize UI');
    }
  }

  private injectIntoGmail = () => {
    console.log('%c[Mailaid] Starting Gmail injection', 'background: #FF9800; color: white; padding: 2px 4px; border-radius: 2px;');

    // Find the right column in Gmail
    const rightColumn = document.querySelector('[role="complementary"]');
    console.log('[Mailaid] Right column found:', !!rightColumn);

    if (!rightColumn) {
      console.log('[Mailaid] Right column not found, retrying in 1s...');
      setTimeout(() => this.injectIntoGmail(), 1000);
      return;
    }

    // Check if Mailaid container already exists
    const existingContainer = document.getElementById('mailaid');
    console.log('[Mailaid] Existing container found:', !!existingContainer);

    if (existingContainer) {
      console.log('[Mailaid] Container already exists, skipping injection');
      return;
    }

    // Create and inject the Mailaid container
    try {
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = 'mailaid';
        this.container.className = 'mailaid-container';
      }

      this.container.innerHTML = `
        <div class="mailaid-header">
          <h2>Mailaid</h2>
        </div>
        <div class="mailaid-content">
          <div id="mailaid-root"></div>
        </div>
      `;

      rightColumn.prepend(this.container);
      console.log('%c[Mailaid] Container injected successfully', 'background: #4CAF50; color: white; padding: 2px 4px; border-radius: 2px;');

    } catch (error) {
      console.error('[Mailaid] Error during injection:', error);
    }
  }

  private attachEventListeners() {
    try {
      // Listen for email view changes
      const observer = new MutationObserver(() => {
        this.handleEmailViewChange();
      });

      // Observe the main content area for changes
      const mainContent = document.querySelector('[role="main"]');
      if (mainContent) {
        observer.observe(mainContent, {
          childList: true,
          subtree: true
        });
        this.updateProgress(1, 'success');
        setTimeout(() => this.updateProgress(2), 500);
      } else {
        this.updateProgress(1, 'error', 'Could not find Gmail main content');
      }
    } catch (error) {
      console.error('Mailaid: Error attaching event listeners:', error);
      this.updateProgress(1, 'error', 'Failed to set up email observer');
    }
  }

  private async handleEmailViewChange() {
    try {
      const emailContent = this.getCurrentEmailContent();
      if (emailContent) {
        this.updateProgress(2, 'loading', 'Analyzing email content...');
        const analysis = await this.analyzeEmail(emailContent);
        this.updateUI(analysis);
      }
    } catch (error) {
      console.error('Mailaid: Error handling email change:', error);
      this.updateProgress(2, 'error', 'Failed to analyze email');
    }
  }

  private getCurrentEmailContent(): GmailMessage | null {
    // Extract current email content from Gmail DOM
    const emailContainer = document.querySelector('[role="main"] .a3s');
    if (!emailContainer) return null;

    // Extract email metadata
    const headers = Array.from(document.querySelectorAll('.gE.iv.gt'));
    const messageId = this.getMessageId();

    return {
      id: messageId,
      threadId: messageId,
      snippet: emailContainer.textContent || '',
      payload: {
        headers: headers.map(header => ({
          name: header.getAttribute('data-hid') || '',
          value: header.textContent || ''
        })),
        body: {
          data: emailContainer.innerHTML
        }
      }
    };
  }

  private getMessageId(): string {
    // Extract message ID from URL or DOM
    const url = new URL(window.location.href);
    return url.searchParams.get('msgid') || '';
  }

  private async analyzeEmail(email: GmailMessage) {
    try {
      debugLog('Processing email for analysis:', { messageId: email.id });
      
      // Transform GmailMessage to ProcessedEmail
      const processedEmail: ProcessedEmail = {
        content: email.payload.body.data,
        metadata: {
          id: email.id,
          threadId: email.threadId,
          headers: email.payload.headers,
          snippet: email.snippet
        }
      };
      
      debugLog('Calling analyzeEmail function with processed data:', { emailId: processedEmail.metadata.id });
      const result = await emailAnalysis.analyzeEmail(processedEmail);
      debugLog('Received response from analyzeEmail function:', result);
      return result;
    } catch (error) {
      console.error('Mailaid: Error calling analyzeEmail function:', error);
      this.updateProgress(2, 'error', 'Failed to connect to backend');
      throw error;
    }
  }

  private updateUI(analysis: EmailAnalysisResult) {
    if (!this.sidebar) return;

    try {
      // Update progress to success before showing analysis
      this.updateProgress(2, 'success');
      setTimeout(() => {
        if (!this.sidebar) return;
        
        // Clear existing content
        this.sidebar.innerHTML = '';

        // Create a container for the button
        const buttonContainer = document.createElement('div');
        buttonContainer.style.marginBottom = '16px';
        buttonContainer.appendChild(this.createOpenModalButton());
        this.sidebar.appendChild(buttonContainer);

        // Create analysis sections
        this.createTopicsSection(analysis.topics || []);
        this.createSentimentSection(analysis.sentiment || { score: 0, magnitude: 0 });
        this.createActionItemsSection(analysis.actionItems || []);
        this.createEntitiesSection(analysis.entities || []);

        console.log('Mailaid: Successfully updated analysis UI');
        this.updateProgress(3, 'success'); // Mark as ready
      }, 500);
    } catch (error) {
      console.error('Mailaid: Error updating UI:', error);
      this.updateProgress(2, 'error', 'Failed to display analysis');
    }
  }

  private createTopicsSection(topics: string[]) {
    const section = document.createElement('div');
    section.className = 'mailaid-section';
    section.innerHTML = `
      <h3>Topics</h3>
      <ul>
        ${topics.map(topic => `<li>${topic}</li>`).join('')}
      </ul>
    `;
    this.sidebar?.appendChild(section);
  }

  private createSentimentSection(sentiment: { score: number; magnitude: number }) {
    const section = document.createElement('div');
    section.className = 'mailaid-section';
    section.innerHTML = `
      <h3>Sentiment</h3>
      <div class="sentiment-meter" style="--sentiment: ${sentiment.score}">
        ${this.getSentimentEmoji(sentiment.score)}
      </div>
    `;
    this.sidebar?.appendChild(section);
  }

  private createActionItemsSection(actionItems: string[]) {
    const section = document.createElement('div');
    section.className = 'mailaid-section';
    section.innerHTML = `
      <h3>Action Items</h3>
      <ul>
        ${actionItems.map(item => `
          <li>
            <label>
              <input type="checkbox">
              <span>${item}</span>
            </label>
          </li>
        `).join('')}
      </ul>
    `;
    this.sidebar?.appendChild(section);
  }

  private createEntitiesSection(entities: Array<{ name: string; type: string }>) {
    const section = document.createElement('div');
    section.className = 'mailaid-section';
    section.innerHTML = `
      <h3>Key Entities</h3>
      <ul>
        ${entities.map(entity => `
          <li class="entity-${entity.type.toLowerCase()}">${entity.name}</li>
        `).join('')}
      </ul>
    `;
    this.sidebar?.appendChild(section);
  }

  private getSentimentEmoji(score: number): string {
    if (score > 0.5) return '😊';
    if (score > 0) return '🙂';
    if (score === 0) return '😐';
    if (score > -0.5) return '🙁';
    return '😞';
  }

  private createOpenModalButton() {
    const button = document.createElement('button');
    button.className = 'mailaid-button';
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="3" y1="9" x2="21" y2="9"></line>
        <line x1="9" y1="21" x2="9" y2="9"></line>
      </svg>
      Open in Modal
    `;
    button.onclick = () => this.openModal();
    return button;
  }

  private openModal() {
    if (this.modalOverlay) {
      this.modalOverlay.classList.add('active');
      // Clone the current sidebar content into the modal
      if (this.sidebar && this.modal) {
        this.modal.innerHTML = '';
        const closeButton = document.createElement('button');
        closeButton.className = 'mailaid-modal-close';
        closeButton.innerHTML = '×';
        closeButton.onclick = () => this.closeModal();
        this.modal.appendChild(closeButton);
        this.modal.appendChild(this.sidebar.cloneNode(true));
      }
    }
  }

  private closeModal() {
    if (this.modalOverlay) {
      this.modalOverlay.classList.remove('active');
    }
  }
}

// Initialize Gmail integration with retry mechanism
function initializeGmailIntegration(retryCount = 0) {
  const MAX_RETRIES = 10;
  const RETRY_DELAY = 1000; // 1 second

  try {
    debugLog(`Attempting initialization (attempt ${retryCount + 1}/${MAX_RETRIES})`);
    
    // Wait for Gmail to be fully loaded
    if (document.readyState === 'complete') {
      debugLog('Document is ready, checking for Gmail interface...');
      
      // Look for Gmail's main container
      const mainContent = document.querySelector('[role="main"]');
      const rightColumn = document.querySelector('[role="complementary"]');
      
      if (mainContent && rightColumn) {
        debugLog('Gmail interface detected, initializing...');
        GmailUI.getInstance();
      } else {
        if (retryCount < MAX_RETRIES) {
          debugLog('Gmail interface not ready, will retry...');
          setTimeout(() => initializeGmailIntegration(retryCount + 1), RETRY_DELAY);
        } else {
          console.error('%c[Mailaid] Failed to initialize after maximum retries', 'background: #f44336; color: white; padding: 2px 4px; border-radius: 2px;');
        }
      }
    } else {
      debugLog('Document not ready, waiting...');
      setTimeout(() => initializeGmailIntegration(retryCount), RETRY_DELAY);
    }
  } catch (error) {
    console.error('[Mailaid] Error during initialization:', error);
  }
}

// Start initialization immediately and also listen for DOM ready
debugLog('Starting Mailaid initialization');
initializeGmailIntegration();

// Also initialize when DOM is ready to ensure we don't miss anything
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    debugLog('DOM Content Loaded event fired');
    initializeGmailIntegration();
  });
}

// Also try to initialize when the URL changes (Gmail is a SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    debugLog('URL changed, attempting reinitialization');
    initializeGmailIntegration();
  }
}).observe(document, { subtree: true, childList: true });

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYSIS_UPDATED') {
    // Update UI with new analysis
    const ui = document.querySelector('#mailaid');
    if (ui) {
      // Update the UI with new analysis data
      // This will be handled by the GmailUI instance
      console.log('Mailaid: Received analysis update');
    }
  }
  return true;
});