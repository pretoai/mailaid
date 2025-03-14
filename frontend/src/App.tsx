import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { auth } from './utils/firebase';
import { Login } from './components/Login';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Mailaid</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <button
              onClick={() => auth.signOut()}
              className="text-sm text-red-500 hover:text-red-600"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {/* Add your main application content here */}
        <p className="text-muted-foreground">
          Welcome to Mailaid! Your emails will be analyzed and displayed here.
        </p>
      </main>
    </div>
  );
}; 