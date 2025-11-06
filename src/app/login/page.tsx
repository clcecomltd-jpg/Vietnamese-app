'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const [email, setEmail] = useState('demo@vietnamese-app.com');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        redirect: false,
      });

      if (result?.ok) {
        router.push('/learn');
      } else {
        alert('Failed to sign in');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      alert('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[--primary] to-[--secondary] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[--primary] mb-2">🇻🇳 Vietnamese</h1>
          <p className="text-[--gray-700]">Learn Vietnamese the fun way!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-bold mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[--gray-200] rounded-xl focus:border-[--primary] focus:outline-none"
              placeholder="your@email.com"
              required
            />
          </div>

          <Button type="submit" fullWidth disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>

          <div className="text-center text-sm text-[--gray-700]">
            <p>Demo account pre-filled!</p>
            <p className="mt-2">
              This is a simplified auth for demo purposes.
              <br />
              In production, use email magic links or OAuth.
            </p>
          </div>
        </form>
      </Card>
    </div>
  );
}
