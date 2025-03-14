import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchResults } from '../search-results';

describe('SearchResults', () => {
  const mockResults = {
    timeline: [
      {
        id: '1',
        subject: 'Test Email',
        from: 'test@example.com',
        date: new Date().toISOString(),
        content: 'Test content',
      },
    ],
    people: [
      {
        email: 'test@example.com',
        name: 'Test User',
        interactions: 5,
      },
    ],
  };

  it('renders without crashing', () => {
    render(<SearchResults results={mockResults} onClose={() => {}} />);
    expect(screen.getByText('Search Results')).toBeInTheDocument();
  });

  it('displays timeline results', () => {
    render(<SearchResults results={mockResults} onClose={() => {}} />);
    expect(screen.getByText('Test Email')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('displays people results', () => {
    render(<SearchResults results={mockResults} onClose={() => {}} />);
    const peopleTab = screen.getByText('People');
    fireEvent.click(peopleTab);
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('5 interactions')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = jest.fn();
    render(<SearchResults results={mockResults} onClose={onClose} />);
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
}); 