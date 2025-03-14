import '../styles/content.css';

import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFunctions, httpsCallable, connectFunctionsEmulator, Functions } from 'firebase/functions';
import { functions, app, emailAnalysis } from '../utils/firebase-config';
import { ProcessedEmail, EmailAnalysisResult } from '../types/index';
import { getStorage } from 'firebase/storage';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'firebase/auth';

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
        debugLog('Attempting Firebase health check...');
        const result = await healthCheck();
        debugLog('Health check response:', result.data);
        
        const isHealthy = result.data.status === 'ok';
        this.healthStatus.firebase = isHealthy;
        debugLog(`Firebase health check: ${isHealthy ? 'passed' : 'failed'} (Status: ${result.data.status})`);
        return isHealthy;
      } catch (error) {
        // Log detailed error information
        if (error instanceof Error) {
          debugLog('Firebase health check error details:', {
            message: error.message,
            name: error.name,
            stack: error.stack
          });
        } else {
          debugLog('Firebase health check failed with non-Error object:', error);
        }
        
        this.healthStatus.firebase = false;
        return false;
      }
    } catch (error) {
      debugLog('Firebase initialization error:', error instanceof Error ? error.message : 'Unknown error');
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

    const requiredElements = [
      { selector: '.mailaid-sidebar', name: 'Sidebar' },
      { selector: '.mailaid-modal-overlay', name: 'Modal Overlay' },
      { selector: '.mailaid-header', name: 'Header' },
      { selector: '#mailaid-root', name: 'Root Container' }
    ];

    const missingElements = requiredElements.filter(({ selector, name }) => {
      const element = selector.startsWith('#') ? 
        document.getElementById(selector.slice(1)) : 
        document.querySelector(selector);
      const exists = !!element;
      if (!exists) {
        debugLog(`UI check: Missing ${name} element (${selector})`);
      }
      return !exists;
    });

    const allPresent = missingElements.length === 0;
    this.healthStatus.ui = allPresent;
    
    if (allPresent) {
      debugLog('UI integrity check: All elements present');
    } else {
      debugLog('UI integrity check failed:', missingElements.map(e => e.name).join(', '));
    }
    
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
  private toolbarButton: HTMLDivElement | null = null;
  private dropdown: HTMLDivElement | null = null;
  private modalOverlay: HTMLDivElement | null = null;
  private modal: HTMLDivElement | null = null;
  private static instance: GmailUI | null = null;
  private auth = getAuth(app);
  private provider = new GoogleAuthProvider();
  private progressSteps = [
    'Initializing Mailaid...',
    'Checking authentication...',
    'Setting up email observer...',
    'Connecting to backend...',
    'Ready to analyze emails!'
  ];
  private currentStep = 0;

  private constructor() {
    this.injectIntoGmail = this.injectIntoGmail.bind(this);
    this.initializeWithChecks();
    this.setupAuthListener();
  }

  static getInstance(): GmailUI {
    if (!GmailUI.instance) {
      GmailUI.instance = new GmailUI();
    }
    return GmailUI.instance;
  }

  private setupAuthListener() {
    onAuthStateChanged(this.auth, (user) => {
      if (user) {
        debugLog('User is signed in:', user.email);
        this.updateProgress(1, 'success', 'Authenticated successfully');
        this.attachEventListeners();
      } else {
        debugLog('No user signed in');
        this.updateProgress(1, 'error', 'Authentication required');
      }
    });
  }

  private async signIn() {
    try {
      this.updateProgress(1, 'loading', 'Signing in...');
      this.provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
      const result = await signInWithPopup(this.auth, this.provider);
      debugLog('Sign-in successful:', result.user.email);
      return true;
    } catch (error) {
      console.error('Sign-in error:', error);
      this.updateProgress(1, 'error', 'Sign-in failed');
      return false;
    }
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

      // Check authentication
      if (!this.auth.currentUser) {
        this.updateProgress(1, 'loading', 'Authentication required');
        const signedIn = await this.signIn();
        if (!signedIn) return;
      }

      // Schedule periodic health checks
      this.startHealthCheckInterval();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Mailaid: Initialization failed:', errorMessage);
      this.updateProgress(0, 'error', `Initialization failed: ${errorMessage}`);
    }
  }

  private startHealthCheckInterval() {
    let consecutiveFailures = 0;
    const maxRetries = 3;
    let intervalId: number;

    const runHealthCheck = async () => {
      const healthCheck = HealthCheck.getInstance();
      const isHealthy = await healthCheck.runAllChecks();

      if (!isHealthy) {
        consecutiveFailures++;
        debugLog(`Health check failed (${consecutiveFailures}/${maxRetries})`);

        const status = healthCheck.getStatus();
        const messages = {
          firebase: 'Backend connection issue',
          gmail: 'Gmail interface not detected',
          network: 'Network connectivity issue',
          ui: 'UI integrity compromised'
        };

        const failedChecks = Object.entries(status)
          .filter(([_, passed]) => !passed)
          .map(([check]) => messages[check as keyof typeof messages]);

        this.updateProgress(2, 'error', `Health check failed: ${failedChecks.join(', ')}`);

        if (consecutiveFailures >= maxRetries) {
          debugLog('Max retries reached, stopping health checks');
          window.clearInterval(intervalId);
          return;
        }

        // Exponential backoff for retries
        const delay = Math.min(1000 * Math.pow(2, consecutiveFailures), 30000);
        debugLog(`Retrying in ${delay}ms`);
        setTimeout(runHealthCheck, delay);
      } else {
        consecutiveFailures = 0;
        this.updateProgress(2, 'success', 'System healthy');
      }
    };

    // Start the interval
    intervalId = window.setInterval(runHealthCheck, CONFIG.settings.healthCheck.interval);
    debugLog('Health check interval started');
  }

  private injectIntoGmail = () => {
    console.log('%c[Mailaid] Starting Gmail button injection', 'background: #FF9800; color: white; padding: 2px 4px; border-radius: 2px;');

    // Find the Gmail search container
    const searchContainer = document.querySelector('.gb_Re.gb_Ue'); // Gmail's search container
    console.log('[Mailaid] Search container found:', !!searchContainer, searchContainer);

    if (!searchContainer) {
      console.log('[Mailaid] Search container not found, retrying in 1s...');
      setTimeout(() => this.injectIntoGmail(), 1000);
      return;
    }

    // Check if Mailaid button already exists
    const existingButton = document.getElementById('mailaid-toolbar-button');
    console.log('[Mailaid] Existing button found:', !!existingButton);

    if (existingButton) {
      console.log('[Mailaid] Button already exists, checking required elements...');
      const dropdown = document.getElementById('mailaid-dropdown');
      const modalOverlay = document.querySelector('.mailaid-modal-overlay');
      if (!dropdown || !modalOverlay) {
        console.log('[Mailaid] Missing required elements, reinitializing...');
        existingButton.remove();
      } else {
        console.log('[Mailaid] All required elements present, skipping injection');
        this.toolbarButton = existingButton as HTMLDivElement;
        this.dropdown = dropdown as HTMLDivElement;
        this.modalOverlay = modalOverlay as HTMLDivElement;
        this.modal = modalOverlay.querySelector('.mailaid-modal') as HTMLDivElement;
        return;
      }
    }

    // Create and inject the Mailaid button
    try {
      console.log('[Mailaid] Creating new button...');
      
      // Create button container
      const buttonContainer = document.createElement('div');
      buttonContainer.className = 'mailaid-button-container';
      
      // Create toolbar button
      this.toolbarButton = document.createElement('div');
      this.toolbarButton.id = 'mailaid-toolbar-button';
      this.toolbarButton.className = 'mailaid-toolbar-button';
      this.toolbarButton.setAttribute('role', 'button');
      this.toolbarButton.setAttribute('aria-label', 'Mailaid Analysis');
      this.toolbarButton.innerHTML = `
        <div class="mailaid-button-content">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20">
            <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <span class="mailaid-button-text">Analyze</span>
        </div>
      `;

      buttonContainer.appendChild(this.toolbarButton);

      // Create dropdown
      this.dropdown = document.createElement('div');
      this.dropdown.id = 'mailaid-dropdown';
      this.dropdown.className = 'mailaid-dropdown';
      document.body.appendChild(this.dropdown);

      // Create modal overlay
      this.modalOverlay = document.createElement('div');
      this.modalOverlay.className = 'mailaid-modal-overlay';
      document.body.appendChild(this.modalOverlay);

      // Create modal
      this.modal = document.createElement('div');
      this.modal.className = 'mailaid-modal';
      this.modalOverlay.appendChild(this.modal);

      // Add close button to modal
      const closeButton = document.createElement('button');
      closeButton.className = 'mailaid-modal-close';
      closeButton.innerHTML = '×';
      closeButton.onclick = () => this.closeModal();
      this.modal.appendChild(closeButton);

      // Add click handlers
      this.toolbarButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown();
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', () => {
        if (this.dropdown) {
          this.dropdown.classList.remove('active');
        }
      });

      // Insert the button after the search input
      searchContainer.appendChild(buttonContainer);

      console.log('%c[Mailaid] Button injected successfully', 'background: #4CAF50; color: white; padding: 2px 4px; border-radius: 2px;');
      
      // Show initial progress
      this.updateProgress(0);
    } catch (error) {
      console.error('[Mailaid] Error during button injection:', error);
    }
  }

  private toggleDropdown() {
    if (!this.dropdown || !this.toolbarButton) return;

    const isActive = this.dropdown.classList.contains('active');
    
    if (!isActive) {
      // Check authentication before showing dropdown
      if (!this.auth.currentUser) {
        this.signIn();
        return;
      }

      // Position the dropdown below the button
      const buttonRect = this.toolbarButton.getBoundingClientRect();
      this.dropdown.style.top = `${buttonRect.bottom}px`;
      this.dropdown.style.left = `${buttonRect.left}px`;
    }
    
    this.dropdown.classList.toggle('active');
  }

  private updateProgress(step: number, status: 'loading' | 'success' | 'error' = 'loading', message?: string) {
    if (!this.dropdown) return;

    // Show auth prompt if authentication is required
    if (step === 1 && status === 'error' && message === 'Authentication required') {
      this.dropdown.innerHTML = `
        <div class="mailaid-dropdown-content">
          <div class="mailaid-auth-prompt">
            <h3>Sign in Required</h3>
            <p>Please sign in with your Google account to use Mailaid's email analysis features.</p>
            <button class="mailaid-signin-button" onclick="this.signIn()">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path fill="currentColor" d="M12.545,12.151L12.545,12.151c0,1.054,0.855,1.909,1.909,1.909h3.536c-0.607,1.972-2.101,3.467-4.073,4.073v-1.909c0-1.054-0.855-1.909-1.909-1.909h-3.536c0.607-1.972,2.101-3.467,4.073-4.073V12.151z M12,2C6.477,2,2,6.477,2,12c0,5.523,4.477,10,10,10s10-4.477,10-10C22,6.477,17.523,2,12,2z M12,20c-4.418,0-8-3.582-8-8s3.582-8,8-8s8,3.582,8,8S16.418,20,12,20z"/>
              </svg>
              Sign in with Google
            </button>
          </div>
        </div>
      `;
      return;
    }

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

    this.dropdown.innerHTML = `
      <div class="mailaid-dropdown-content">
        <div class="mailaid-section">
          <h3>Mailaid Setup Progress</h3>
          <div class="progress-steps">
            ${steps}
          </div>
        </div>
      </div>
    `;

    // Update button state
    if (this.toolbarButton) {
      this.toolbarButton.classList.toggle('error', status === 'error');
      this.toolbarButton.classList.toggle('success', status === 'success');
    }

    console.log(`Mailaid: ${message || this.progressSteps[step]}`);
  }

  private initializeUI() {
    try {
      debugLog('Starting UI initialization');
      
      // Create main container and root
      this.container = document.createElement('div');
      this.container.id = 'mailaid';
      this.container.className = 'mailaid-container';

      const root = document.createElement('div');
      root.id = 'mailaid-root';
      this.container.appendChild(root);

      // Create header
      const header = document.createElement('div');
      header.className = 'mailaid-header';
      header.innerHTML = '<h2>Mailaid Analysis</h2>';
      root.appendChild(header);

      // Create sidebar
      const sidebar = document.createElement('div');
      sidebar.className = 'mailaid-sidebar';
      root.appendChild(sidebar);

      // Create toolbar button
      this.toolbarButton = document.createElement('div');
      this.toolbarButton.id = 'mailaid-toolbar-button';
      this.toolbarButton.className = 'mailaid-toolbar-button';
      this.toolbarButton.setAttribute('role', 'button');
      this.toolbarButton.setAttribute('aria-label', 'Mailaid Analysis');
      this.toolbarButton.innerHTML = `
        <div class="mailaid-button-content">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20">
            <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <span class="mailaid-button-text">Analyze</span>
        </div>
      `;

      // Create dropdown
      this.dropdown = document.createElement('div');
      this.dropdown.id = 'mailaid-dropdown';
      this.dropdown.className = 'mailaid-dropdown';
      document.body.appendChild(this.dropdown);

      // Create modal overlay
      this.modalOverlay = document.createElement('div');
      this.modalOverlay.className = 'mailaid-modal-overlay';
      document.body.appendChild(this.modalOverlay);

      // Create modal
      this.modal = document.createElement('div');
      this.modal.className = 'mailaid-modal';
      this.modalOverlay.appendChild(this.modal);

      // Add close button to modal
      const closeButton = document.createElement('button');
      closeButton.className = 'mailaid-modal-close';
      closeButton.innerHTML = '×';
      closeButton.onclick = () => this.closeModal();
      this.modal.appendChild(closeButton);

      // Add container to document body
      document.body.appendChild(this.container);

      // Show initial progress
      this.updateProgress(0);
      debugLog('UI initialization complete');

      // Force immediate injection
      this.injectIntoGmail();
    } catch (error) {
      console.error('Mailaid: Error initializing UI:', error);
      this.updateProgress(0, 'error', 'Failed to initialize UI');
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
    if (!this.dropdown || !this.modal) return;

    try {
      // Update progress to success before showing analysis
      this.updateProgress(2, 'success');
      setTimeout(() => {
        if (!this.dropdown || !this.modal) return;
        
        // Create analysis content
        const analysisContent = `
          <div class="mailaid-analysis">
            <h3>Email Analysis</h3>
            <div class="analysis-content">
              ${this.formatAnalysisResults(analysis)}
            </div>
          </div>
        `;

        // Update modal content
        this.modal.innerHTML = analysisContent;
        this.modalOverlay?.classList.add('active');
      }, 500);
    } catch (error) {
      console.error('Mailaid: Error updating UI with analysis:', error);
      this.updateProgress(2, 'error', 'Failed to display analysis results');
    }
  }

  private formatAnalysisResults(analysis: EmailAnalysisResult): string {
    return `
      <div class="analysis-section">
        <h4>Summary</h4>
        <p>${analysis.summary || 'No summary available'}</p>
      </div>
      ${analysis.insights ? `
        <div class="analysis-section">
          <h4>Key Insights</h4>
          <ul>
            ${analysis.insights.map((insight: string) => `<li>${insight}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
      ${analysis.actions ? `
        <div class="analysis-section">
          <h4>Suggested Actions</h4>
          <ul>
            ${analysis.actions.map((action: string) => `<li>${action}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    `;
  }

  private closeModal() {
    if (this.modalOverlay) {
      this.modalOverlay.classList.remove('active');
    }
  }
}