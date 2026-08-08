'use client';

import { useState } from 'react';

interface SectionPasswordGateProps {
  sectionName: string;
  sectionColor: string;
  sectionId: string;
  onSuccess: () => void;
}

export function SectionPasswordGate({
  sectionName,
  sectionColor,
  sectionId,
  onSuccess,
}: SectionPasswordGateProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/practice/verify-section-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section_id: sectionId,
          password: password.trim().toUpperCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Verification failed');
        setPassword('');
        setLoading(false);
        return;
      }

      // Success
      onSuccess();
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-graph-paper flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header with section info */}
        <div
          className="rounded-t-lg p-6 sm:p-8 text-white shadow-lg"
          style={{ backgroundColor: sectionColor }}
        >
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-1">
            {sectionName}
          </h2>
          <p className="text-sm sm:text-base opacity-90 font-body">
            Practice Mode
          </p>
        </div>

        {/* Gate form */}
        <div className="bg-white rounded-b-lg p-6 sm:p-8 shadow-lg">
          <p className="text-sm sm:text-base text-ink-navy font-body mb-6 opacity-80">
            Enter the password for {sectionName} to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-display font-bold text-ink-navy mb-2">
                Section Password
              </label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(''); // Clear error on input change
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-leaf-green focus:outline-none font-mono text-base transition-colors uppercase"
                autoFocus
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-coral-flare bg-opacity-10 border-l-4 border-coral-flare rounded p-3">
                <p className="text-sm text-coral-flare font-body">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!password.trim() || loading}
              className="w-full py-3 bg-leaf-green text-white font-display font-bold rounded-lg hover:opacity-90 disabled:opacity-50 active:scale-95 transition-all focus-ring min-h-[44px] text-sm sm:text-base"
            >
              {loading ? 'Verifying...' : 'Enter Section'}
            </button>
          </form>

          <p className="text-xs text-ink-navy opacity-60 font-body mt-4 text-center">
            Ask your teacher for the password
          </p>
        </div>
      </div>
    </div>
  );
}
