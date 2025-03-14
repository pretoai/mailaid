import React, { useEffect, useState } from 'react';
import { GmailService } from '../utils/gmail-service';

interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export const EmailList: React.FC = () => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const gmailService = new GmailService();

  const loadEmails = async (query: string = '') => {
    try {
      setLoading(true);
      setError(null);
      const messages = await gmailService.listEmails(20, query);
      
      const processedEmails = messages.map(message => {
        const headers = gmailService.getEmailHeaders(message);
        return {
          id: message.id,
          subject: headers.subject || '(No Subject)',
          from: headers.from || 'Unknown Sender',
          date: headers.date || 'Unknown Date',
          snippet: message.snippet || '',
        };
      });

      setEmails(processedEmails);
    } catch (error) {
      console.error('Error loading emails:', error);
      setError('Failed to load emails. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmails();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadEmails(searchQuery);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
        <button
          onClick={() => loadEmails()}
          className="ml-2 text-primary hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search emails..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          Search
        </button>
      </form>

      <div className="space-y-4">
        {emails.length === 0 ? (
          <p className="text-center text-muted-foreground">No emails found</p>
        ) : (
          emails.map((email) => (
            <div
              key={email.id}
              className="p-4 border rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{email.subject}</h3>
                <span className="text-sm text-muted-foreground">
                  {new Date(email.date).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                From: {email.from}
              </p>
              <p className="text-sm">{email.snippet}...</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}; 