/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/content-scripts/gmail-integration.ts":
/*!**************************************************!*\
  !*** ./src/content-scripts/gmail-integration.ts ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var firebase_functions__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! firebase/functions */ "./node_modules/firebase/functions/dist/esm/index.esm.js");
/* harmony import */ var _utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/firebase-config */ "./src/utils/firebase-config.ts");


// Debug logging function
function debugLog(message, data) {
    const prefix = '[Mailaid Debug]';
    if (data) {
        console.log(prefix, message, data);
    }
    else {
        console.log(prefix, message);
    }
}
// Add immediate logging when the script loads
console.log('[Mailaid] Content script loaded');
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
const CONFIG = (function () {
    try {
        const windowConfig = window.__MAILAID_CONFIG__ || {};
        return {
            ...RUNTIME_CONFIG,
            ...windowConfig,
            settings: {
                ...RUNTIME_CONFIG.settings,
                ...(windowConfig.settings || {})
            }
        };
    }
    catch (error) {
        console.error('Failed to load custom config, using defaults:', error);
        return RUNTIME_CONFIG;
    }
})();
debugLog('Using Firebase configuration from centralized config');
// Initialize Firebase functions
const analyzeEmail = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_0__.httpsCallable)(_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions, 'email-analyze');
const updateKnowledgeBase = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_0__.httpsCallable)(_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions, 'update-knowledge-base');
// Add this before the GmailUI class
class HealthCheck {
    constructor() {
        this.healthStatus = {
            firebase: false,
            gmail: false,
            network: false,
            ui: false,
        };
    }
    static getInstance() {
        if (!HealthCheck.instance) {
            HealthCheck.instance = new HealthCheck();
        }
        return HealthCheck.instance;
    }
    async checkFirebase() {
        try {
            // First try a simple test of Firebase initialization
            if (!_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.app || !_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions) {
                debugLog('Firebase health check failed: Firebase not properly initialized');
                this.healthStatus.firebase = false;
                return false;
            }
            // Create a lightweight health check function
            const healthCheck = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_0__.httpsCallable)(_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions, 'healthCheck', {
                timeout: CONFIG.settings.healthCheck.timeout
            });
            // Attempt the health check with proper error handling
            try {
                const result = await healthCheck();
                const isHealthy = result.data.status === 'ok';
                this.healthStatus.firebase = isHealthy;
                debugLog('Firebase health check:', isHealthy ? 'passed' : 'failed');
                return isHealthy;
            }
            catch (callError) {
                // Check if this is a CORS error
                if (callError instanceof Error && callError.message.includes('CORS')) {
                    debugLog('Firebase health check encountered CORS issue, falling back to basic connectivity test');
                    // If CORS error, fall back to checking if Firebase is initialized
                    this.healthStatus.firebase = true;
                    return true;
                }
                debugLog('Firebase health check failed:', callError instanceof Error ? callError.message : 'Unknown error');
                this.healthStatus.firebase = false;
                return false;
            }
        }
        catch (error) {
            debugLog('Firebase health check error:', error instanceof Error ? error.message : 'Unknown error');
            this.healthStatus.firebase = false;
            return false;
        }
    }
    checkGmail() {
        const requiredElements = [
            '[role="main"]',
            '[role="complementary"]',
            '.aeH' // Gmail's main container
        ];
        const allPresent = requiredElements.every(selector => {
            const element = document.querySelector(selector);
            return !!element;
        });
        this.healthStatus.gmail = allPresent;
        debugLog('Gmail DOM check:', allPresent ? 'passed' : 'failed');
        return allPresent;
    }
    async checkNetwork() {
        try {
            const response = await fetch('https://www.google.com/favicon.ico', {
                mode: 'no-cors',
                cache: 'no-cache'
            });
            this.healthStatus.network = true;
            debugLog('Network connectivity check passed');
            return true;
        }
        catch (error) {
            console.error('Network connectivity check failed:', error);
            this.healthStatus.network = false;
            return false;
        }
    }
    checkUI() {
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
    async initializeChecks() {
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
                if (_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.app && _utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions) {
                    debugLog('Firebase is initialized but health check failed, continuing anyway');
                    return true;
                }
                return false;
            }
            return true;
        }
        catch (error) {
            debugLog('Health check initialization failed:', error instanceof Error ? error.message : 'Unknown error');
            return false;
        }
    }
    async runAllChecks() {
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
                return !!(_utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.app && _utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.functions);
            });
            const domChecks = [
                this.checkGmail(),
                this.checkUI()
            ];
            const allPassed = [networkOk, firebaseOk, ...domChecks].every(result => result);
            debugLog('Health check results:', this.healthStatus);
            return allPassed;
        }
        catch (error) {
            debugLog('Error during health checks:', error instanceof Error ? error.message : 'Unknown error');
            return false;
        }
    }
    getStatus() {
        return { ...this.healthStatus };
    }
}
HealthCheck.instance = null;
// Modify the GmailUI class constructor
class GmailUI {
    constructor() {
        this.container = null;
        this.sidebar = null;
        this.modalOverlay = null;
        this.modal = null;
        this.progressSteps = [
            'Initializing Mailaid...',
            'Setting up email observer...',
            'Connecting to backend...',
            'Ready to analyze emails!'
        ];
        this.currentStep = 0;
        this.initializeWithChecks();
    }
    static getInstance() {
        if (!GmailUI.instance) {
            GmailUI.instance = new GmailUI();
        }
        return GmailUI.instance;
    }
    async initializeWithChecks() {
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
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            console.error('Mailaid: Initialization failed:', errorMessage);
            this.updateProgress(0, 'error', `Initialization failed: ${errorMessage}`);
        }
    }
    startHealthCheckInterval() {
        let consecutiveFailures = 0;
        let intervalId = null;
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
                            if (!healthStatus[check]) {
                                this.updateProgress(2, 'error', message);
                                break;
                            }
                        }
                        // Clear interval after max retries
                        if (intervalId) {
                            clearInterval(intervalId);
                            intervalId = null;
                        }
                    }
                    else {
                        // Retry with exponential backoff
                        const delay = CONFIG.settings.healthCheck.retryDelay * Math.pow(2, consecutiveFailures - 1);
                        setTimeout(runHealthCheck, delay);
                    }
                }
                else {
                    consecutiveFailures = 0;
                }
            }
            catch (error) {
                debugLog('Health check interval error:', error instanceof Error ? error.message : 'Unknown error');
            }
        };
        // Start the interval
        intervalId = window.setInterval(runHealthCheck, CONFIG.settings.healthCheck.interval);
    }
    updateProgress(step, status = 'loading', message) {
        if (!this.sidebar)
            return;
        const steps = this.progressSteps.map((text, index) => {
            if (index < step) {
                return `<div class="progress-step completed">
          <span class="step-icon">✓</span>
          <span class="step-text">${text}</span>
        </div>`;
            }
            else if (index === step) {
                const icon = status === 'loading' ? '⟳' : status === 'success' ? '✓' : '✗';
                return `<div class="progress-step current ${status}">
          <span class="step-icon">${icon}</span>
          <span class="step-text">${message || text}</span>
        </div>`;
            }
            else {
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
    initializeUI() {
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
        }
        catch (error) {
            console.error('Mailaid: Error initializing UI:', error);
            this.updateProgress(0, 'error', 'Failed to initialize UI');
        }
    }
    injectIntoGmail() {
        try {
            debugLog('Starting Gmail injection');
            // Try to find the Gmail right sidebar
            const rightColumn = document.querySelector('[role="complementary"]');
            debugLog('Right column query result:', { found: !!rightColumn, selector: '[role="complementary"]' });
            if (rightColumn && this.container) {
                // Check if we already injected
                const existing = document.getElementById('mailaid');
                debugLog('Existing Mailaid container:', { found: !!existing });
                if (existing) {
                    debugLog('Removing existing Mailaid container');
                    existing.remove();
                }
                // Find the Meet section container
                const meetSection = rightColumn.querySelector('[data-in-chat-container]');
                debugLog('Meet section query result:', { found: !!meetSection, selector: '[data-in-chat-container]' });
                // Create a wrapper div
                const wrapper = document.createElement('div');
                wrapper.style.margin = meetSection ? '0 0 16px 0' : '16px 0';
                wrapper.style.padding = '0 8px';
                wrapper.appendChild(this.container);
                debugLog('Created wrapper and appended container');
                // Insert at appropriate location
                if (meetSection) {
                    meetSection.insertAdjacentElement('afterend', wrapper);
                    debugLog('Inserted after Meet section');
                }
                else {
                    rightColumn.prepend(wrapper);
                    debugLog('Prepended to right column');
                }
                this.updateProgress(0, 'success');
                debugLog('Initial UI injection completed successfully');
                setTimeout(() => this.updateProgress(1), 500);
            }
            else {
                debugLog('Injection failed - details:', {
                    rightColumnFound: !!rightColumn,
                    containerExists: !!this.container
                });
                this.updateProgress(0, 'loading', 'Looking for Gmail sidebar...');
                // Retry after a short delay
                setTimeout(() => this.injectIntoGmail(), 1000);
            }
        }
        catch (error) {
            console.error('Mailaid: Error injecting into Gmail:', error);
            debugLog('Injection error details:', { error: error instanceof Error ? error.message : 'Unknown error' });
            this.updateProgress(0, 'error', 'Failed to inject into Gmail');
        }
    }
    attachEventListeners() {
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
            }
            else {
                this.updateProgress(1, 'error', 'Could not find Gmail main content');
            }
        }
        catch (error) {
            console.error('Mailaid: Error attaching event listeners:', error);
            this.updateProgress(1, 'error', 'Failed to set up email observer');
        }
    }
    async handleEmailViewChange() {
        try {
            const emailContent = this.getCurrentEmailContent();
            if (emailContent) {
                this.updateProgress(2, 'loading', 'Analyzing email content...');
                const analysis = await this.analyzeEmail(emailContent);
                this.updateUI(analysis);
            }
        }
        catch (error) {
            console.error('Mailaid: Error handling email change:', error);
            this.updateProgress(2, 'error', 'Failed to analyze email');
        }
    }
    getCurrentEmailContent() {
        // Extract current email content from Gmail DOM
        const emailContainer = document.querySelector('[role="main"] .a3s');
        if (!emailContainer)
            return null;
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
    getMessageId() {
        // Extract message ID from URL or DOM
        const url = new URL(window.location.href);
        return url.searchParams.get('msgid') || '';
    }
    async analyzeEmail(email) {
        try {
            debugLog('Processing email for analysis:', { messageId: email.id });
            // Transform GmailMessage to ProcessedEmail
            const processedEmail = {
                content: email.payload.body.data,
                metadata: {
                    id: email.id,
                    threadId: email.threadId,
                    headers: email.payload.headers,
                    snippet: email.snippet
                }
            };
            debugLog('Calling analyzeEmail function with processed data:', { emailId: processedEmail.metadata.id });
            const result = await _utils_firebase_config__WEBPACK_IMPORTED_MODULE_1__.emailAnalysis.analyzeEmail(processedEmail);
            debugLog('Received response from analyzeEmail function:', result);
            return result;
        }
        catch (error) {
            console.error('Mailaid: Error calling analyzeEmail function:', error);
            this.updateProgress(2, 'error', 'Failed to connect to backend');
            throw error;
        }
    }
    updateUI(analysis) {
        if (!this.sidebar)
            return;
        try {
            // Update progress to success before showing analysis
            this.updateProgress(2, 'success');
            setTimeout(() => {
                if (!this.sidebar)
                    return;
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
        }
        catch (error) {
            console.error('Mailaid: Error updating UI:', error);
            this.updateProgress(2, 'error', 'Failed to display analysis');
        }
    }
    createTopicsSection(topics) {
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
    createSentimentSection(sentiment) {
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
    createActionItemsSection(actionItems) {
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
    createEntitiesSection(entities) {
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
    getSentimentEmoji(score) {
        if (score > 0.5)
            return '😊';
        if (score > 0)
            return '🙂';
        if (score === 0)
            return '😐';
        if (score > -0.5)
            return '🙁';
        return '😞';
    }
    createOpenModalButton() {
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
    openModal() {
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
    closeModal() {
        if (this.modalOverlay) {
            this.modalOverlay.classList.remove('active');
        }
    }
}
GmailUI.instance = null;
// Initialize Gmail integration with retry mechanism
function initializeGmailIntegration(retryCount = 0) {
    const MAX_RETRIES = 10;
    const RETRY_DELAY = 1000; // 1 second
    try {
        debugLog(`Attempting initialization (attempt ${retryCount + 1}/${MAX_RETRIES})`);
        // Wait for Gmail to be fully loaded
        if (document.readyState === 'complete' && document.querySelector('[role="main"]')) {
            debugLog('Gmail interface detected, initializing...');
            GmailUI.getInstance();
        }
        else if (retryCount < MAX_RETRIES) {
            debugLog('Gmail interface not ready, will retry...');
            setTimeout(() => initializeGmailIntegration(retryCount + 1), RETRY_DELAY);
        }
        else {
            console.error('Mailaid: Failed to initialize after maximum retries');
        }
    }
    catch (error) {
        console.error('Mailaid: Error during initialization:', error);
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


/***/ }),

/***/ "./src/utils/firebase-config.ts":
/*!**************************************!*\
  !*** ./src/utils/firebase-config.ts ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   app: () => (/* binding */ app),
/* harmony export */   auth: () => (/* binding */ auth),
/* harmony export */   backupFunctions: () => (/* binding */ backupFunctions),
/* harmony export */   db: () => (/* binding */ db),
/* harmony export */   emailAnalysis: () => (/* binding */ emailAnalysis),
/* harmony export */   functions: () => (/* binding */ functions),
/* harmony export */   knowledgeBase: () => (/* binding */ knowledgeBase),
/* harmony export */   searchOperations: () => (/* binding */ searchOperations),
/* harmony export */   signInWithGoogle: () => (/* binding */ signInWithGoogle),
/* harmony export */   signOut: () => (/* binding */ signOut),
/* harmony export */   storage: () => (/* binding */ storage),
/* harmony export */   userManagement: () => (/* binding */ userManagement)
/* harmony export */ });
/* harmony import */ var firebase_app__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! firebase/app */ "./node_modules/firebase/app/dist/esm/index.esm.js");
/* harmony import */ var firebase_functions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! firebase/functions */ "./node_modules/firebase/functions/dist/esm/index.esm.js");
/* harmony import */ var firebase_auth__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! firebase/auth */ "./node_modules/firebase/auth/dist/esm/index.esm.js");
/* harmony import */ var firebase_firestore__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! firebase/firestore */ "./node_modules/firebase/firestore/dist/esm/index.esm.js");
/* harmony import */ var firebase_storage__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! firebase/storage */ "./node_modules/firebase/storage/dist/esm/index.esm.js");





// Initialize Firebase with config from environment variables
const firebaseConfig = {
    apiKey: "AIzaSyAbZKdHpAkJpwtXkpMRNAT9q7b2ZrfeHx8",
    authDomain: "mailaid-ce.firebaseapp.com",
    projectId: "mailaid-ce",
    storageBucket: "mailaid-ce.appspot.com",
    messagingSenderId: "125931654308",
    appId: "1:125931654308:web:081a5f8a9d88c9a8552a31"
};
// Initialize Firebase
const app = (0,firebase_app__WEBPACK_IMPORTED_MODULE_0__.initializeApp)(firebaseConfig);
// Initialize services
const auth = (0,firebase_auth__WEBPACK_IMPORTED_MODULE_2__.getAuth)(app);
const functions = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.getFunctions)(app);
const db = (0,firebase_firestore__WEBPACK_IMPORTED_MODULE_3__.getFirestore)(app);
const storage = (0,firebase_storage__WEBPACK_IMPORTED_MODULE_4__.getStorage)(app);
// Connect to emulators in development
if (true) {
    // Connect to Auth Emulator
    (0,firebase_auth__WEBPACK_IMPORTED_MODULE_2__.connectAuthEmulator)(auth, 'http://localhost:9099', { disableWarnings: true });
    // Connect to Functions Emulator
    (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.connectFunctionsEmulator)(functions, 'localhost', 5003);
    // Connect to Firestore Emulator
    (0,firebase_firestore__WEBPACK_IMPORTED_MODULE_3__.connectFirestoreEmulator)(db, 'localhost', 8080);
    // Connect to Storage Emulator
    (0,firebase_storage__WEBPACK_IMPORTED_MODULE_4__.connectStorageEmulator)(storage, 'localhost', 9199);
    console.log('Connected to Firebase emulators');
}
else {}
// Google Auth Provider
const googleProvider = new firebase_auth__WEBPACK_IMPORTED_MODULE_2__.GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/gmail.readonly');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.modify');
// Authentication functions
const signInWithGoogle = async () => {
    try {
        const result = await (0,firebase_auth__WEBPACK_IMPORTED_MODULE_2__.signInWithPopup)(auth, googleProvider);
        return result.user;
    }
    catch (error) {
        console.error('Error signing in with Google:', error);
        throw error;
    }
};
const signOut = () => auth.signOut();
// Callable functions
const backupFunctions = {
    createBackup: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'backup-createBackup'),
    listBackups: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'backup-listBackups'),
    restoreBackup: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'backup-restoreBackup'),
    scheduleBackup: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'backup-scheduleBackup'),
    cleanupOldBackups: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'backup-cleanupOldBackups'),
};
const knowledgeBase = {
    upsertEntry: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'knowledgeBase-upsertEntry'),
    searchEntries: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'knowledgeBase-searchEntries'),
    deleteEntry: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'knowledgeBase-deleteEntry'),
    getEntry: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'knowledgeBase-getEntry'),
};
const searchOperations = {
    searchEmails: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'search-searchEmails'),
    getSuggestions: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'search-getSuggestions'),
};
const userManagement = {
    getProfile: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'user-getProfile'),
    updateSettings: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'user-updateSettings'),
    deleteAccount: (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'user-deleteAccount'),
};
// Email analysis functions
const emailAnalysis = {
    analyzeEmail: async (email) => {
        try {
            const analyzeEmailFn = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'email-analyzeEmail');
            const result = await analyzeEmailFn(email);
            return result.data;
        }
        catch (error) {
            console.error('Error analyzing email:', error);
            throw error;
        }
    },
    batchAnalyze: async (emails) => {
        try {
            const batchAnalyzeFn = (0,firebase_functions__WEBPACK_IMPORTED_MODULE_1__.httpsCallable)(functions, 'email-batchAnalyze');
            const result = await batchAnalyzeFn({ emails });
            return result.data;
        }
        catch (error) {
            console.error('Error in batch analysis:', error);
            throw error;
        }
    }
};



/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	(() => {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"content-scripts/gmail-integration": 0
/******/ 		};
/******/ 		
/******/ 		// no chunk on demand loading
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunkmailaid"] = self["webpackChunkmailaid"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["vendors-background~content-scripts/gmail-integration","vendors-content-scripts/gmail-integration"], () => (__webpack_require__("./src/content-scripts/gmail-integration.ts")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;