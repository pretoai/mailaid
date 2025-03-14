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

// UI Elements
class GmailUI {
  private container: HTMLDivElement | null = null;
  private sidebar: HTMLDivElement | null = null;

  constructor() {
    this.initializeUI();
    this.attachEventListeners();
  }

  private initializeUI() {
    // Create main container
    this.container = document.createElement('div');
    this.container.id = 'mailaid';
    this.container.className = 'mailaid-container';

    // Create sidebar
    this.sidebar = document.createElement('div');
    this.sidebar.className = 'mailaid-sidebar';
    this.container.appendChild(this.sidebar);

    // Insert into Gmail UI
    const gmailRightSidebar = document.querySelector('[role="complementary"]');
    if (gmailRightSidebar) {
      gmailRightSidebar.prepend(this.container);
    }
  }

  private attachEventListeners() {
    // Listen for email view changes
    const observer = new MutationObserver(() => {
      this.handleEmailViewChange();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private async handleEmailViewChange() {
    const emailContent = this.getCurrentEmailContent();
    if (emailContent) {
      const analysis = await this.analyzeEmail(emailContent);
      this.updateUI(analysis);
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
    // Send message to background script for analysis
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: 'ANALYZE_EMAIL', data: email },
        response => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(response.analysis);
          }
        }
      );
    });
  }

  private updateUI(analysis: any) {
    if (!this.sidebar) return;

    // Clear existing content
    this.sidebar.innerHTML = '';

    // Create analysis sections
    this.createTopicsSection(analysis.topics);
    this.createSentimentSection(analysis.sentiment);
    this.createActionItemsSection(analysis.actionItems);
    this.createEntitiesSection(analysis.entities);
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
}

// Initialize Gmail integration
function initializeGmailIntegration() {
  // Wait for Gmail to load
  const checkGmailReady = setInterval(() => {
    if (document.querySelector('[role="main"]')) {
      clearInterval(checkGmailReady);
      new GmailUI();
    }
  }, 100);
}

// Start initialization
initializeGmailIntegration();

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYSIS_UPDATED') {
    // Update UI with new analysis
    const ui = document.querySelector('#mailaid');
    if (ui) {
      // Update the UI with new analysis data
      // This will be handled by the GmailUI instance
    }
  }
  return true;
}); 