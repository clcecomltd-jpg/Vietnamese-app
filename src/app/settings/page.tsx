'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[--gray-100]">
      <header className="bg-white border-b-2 border-[--gray-200] p-4">
        <div className="container mx-auto max-w-2xl flex items-center">
          <button onClick={() => router.push('/learn')} className="text-2xl mr-4">
            ←
          </button>
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl p-4 space-y-4">
        <Card>
          <h2 className="text-xl font-bold mb-4">Learning Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">Daily Goal</p>
                <p className="text-sm text-[--gray-700]">XP target per day</p>
              </div>
              <select className="px-4 py-2 border-2 border-[--gray-200] rounded-xl">
                <option value="10">10 XP</option>
                <option value="20" selected>20 XP</option>
                <option value="50">50 XP</option>
                <option value="100">100 XP</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">Speech Recognition</p>
                <p className="text-sm text-[--gray-700]">Enable speaking exercises</p>
              </div>
              <input
                type="checkbox"
                className="w-6 h-6"
                disabled
                title="Feature-flagged in environment"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">Audio Playback</p>
                <p className="text-sm text-[--gray-700]">Use Text-to-Speech</p>
              </div>
              <input type="checkbox" className="w-6 h-6" defaultChecked />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-4">Account</h2>
          <Button variant="danger" fullWidth onClick={handleSignOut}>
            Sign Out
          </Button>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-4">About</h2>
          <div className="space-y-2 text-sm text-[--gray-700]">
            <p>
              <strong>Version:</strong> 1.0.0
            </p>
            <p>
              <strong>Framework:</strong> Next.js + TypeScript
            </p>
            <p>
              <strong>Features:</strong> SRS, Gamification, TTS
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
