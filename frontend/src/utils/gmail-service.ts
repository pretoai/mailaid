interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  payload?: {
    headers: Array<{
      name: string;
      value: string;
    }>;
    body?: {
      data?: string;
    };
    parts?: Array<{
      mimeType: string;
      body: {
        data?: string;
      };
    }>;
  };
}

interface ListMessagesResponse {
  messages: Array<{ id: string; threadId: string }>;
  nextPageToken?: string;
}

export class GmailService {
  private baseUrl = 'https://gmail.googleapis.com/gmail/v1/users/me';
  
  private async getAccessToken(): Promise<string> {
    const token = localStorage.getItem('gmail_access_token');
    if (!token) {
      throw new Error('No access token available. Please sign in again.');
    }
    return token;
  }

  private async fetchGmail(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAccessToken();
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Gmail API error: ${response.statusText}`);
    }

    return response.json();
  }

  async listEmails(maxResults: number = 20, query: string = ''): Promise<GmailMessage[]> {
    try {
      // First, get list of message IDs
      const listResponse = await this.fetchGmail(
        `/messages?maxResults=${maxResults}&q=${encodeURIComponent(query)}`
      ) as ListMessagesResponse;

      // Then fetch full message details for each ID
      const messages = await Promise.all(
        listResponse.messages.map(({ id }) =>
          this.fetchGmail(`/messages/${id}?format=full`)
        )
      );

      return messages;
    } catch (error) {
      console.error('Error fetching emails:', error);
      throw error;
    }
  }

  async getEmailContent(messageId: string): Promise<GmailMessage> {
    try {
      return await this.fetchGmail(`/messages/${messageId}?format=full`);
    } catch (error) {
      console.error('Error fetching email content:', error);
      throw error;
    }
  }

  async searchEmails(query: string): Promise<GmailMessage[]> {
    return this.listEmails(20, query);
  }

  async getLabels(): Promise<Array<{ id: string; name: string }>> {
    try {
      const response = await this.fetchGmail('/labels');
      return response.labels;
    } catch (error) {
      console.error('Error fetching labels:', error);
      throw error;
    }
  }

  // Helper method to decode base64 email content
  private decodeBase64(encoded: string): string {
    return atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
  }

  // Extract email body from message
  getEmailBody(message: GmailMessage): string {
    if (!message.payload) return '';

    // Try to get body from the main payload
    if (message.payload.body?.data) {
      return this.decodeBase64(message.payload.body.data);
    }

    // Look for body in message parts
    if (message.payload.parts) {
      const textPart = message.payload.parts.find(
        part => part.mimeType === 'text/plain' || part.mimeType === 'text/html'
      );
      if (textPart?.body?.data) {
        return this.decodeBase64(textPart.body.data);
      }
    }

    return '';
  }

  // Get email headers (subject, from, to, etc.)
  getEmailHeaders(message: GmailMessage): { [key: string]: string } {
    const headers: { [key: string]: string } = {};
    message.payload?.headers.forEach(header => {
      headers[header.name.toLowerCase()] = header.value;
    });
    return headers;
  }
} 