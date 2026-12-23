import { useState } from 'react';
import { Lock, Scissors, Store, User, X } from 'lucide-react';
import { UserRole } from '../types';

interface AuthSheetProps {
  open: boolean;
  onClose: () => void;
  onSignInGoogle: (role: UserRole) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function AuthSheet({
  open,
  onClose,
  onSignInGoogle,
  loading,
  error,
}: AuthSheetProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1B1B1B] border border-[#313030] rounded-t-3xl sm:rounded-2xl p-6 flex flex-col gap-5 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to StyleHub"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#C9A45C] flex items-center justify-center text-[#261900]">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-white">Sign in to StyleHub</h2>
              <p className="text-[12px] text-[#B5B5B5]">
                Secure access powered by Firebase Authentication
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#242424] flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-medium text-[#B5B5B5]">
            Choose account type for first-time sign-in
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedRole('customer')}
              className={`p-3.5 rounded-xl border flex flex-col items-start gap-1.5 text-left transition-colors cursor-pointer ${
                selectedRole === 'customer'
                  ? 'bg-[#412D00]/45 border-[#C9A45C]'
                  : 'bg-[#161616] border-[#313030] hover:border-[#474646]'
              }`}
            >
              <User className="w-5 h-5 text-[#C9A45C]" />
              <span className="text-[14px] font-semibold text-white">Customer</span>
              <span className="text-[11px] text-[#B5B5B5]">Book &amp; manage visits</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('owner')}
              className={`p-3.5 rounded-xl border flex flex-col items-start gap-1.5 text-left transition-colors cursor-pointer ${
                selectedRole === 'owner'
                  ? 'bg-[#412D00]/45 border-[#C9A45C]'
                  : 'bg-[#161616] border-[#313030] hover:border-[#474646]'
              }`}
            >
              <Store className="w-5 h-5 text-[#C9A45C]" />
              <span className="text-[14px] font-semibold text-white">Salon Owner</span>
              <span className="text-[11px] text-[#B5B5B5]">List &amp; manage salon</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#68000E]/60 border border-[#E05252]/50 text-[12px] text-[#FFDAD7]">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => onSignInGoogle(selectedRole)}
          className="w-full min-h-[48px] rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] disabled:opacity-60 text-[#261900] text-[14px] font-semibold transition-colors cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        <div className="flex items-start gap-2 text-[11px] text-[#B5B5B5] leading-relaxed">
          <Lock className="w-3.5 h-3.5 text-[#C9A45C] shrink-0 mt-0.5" />
          <span>
            Admin privileges are never self-assigned and require a locked{' '}
            <code className="font-mono text-white">admins/&#123;uid&#125;</code> record in
            Firestore. Private details remain isolated per account.
          </span>
        </div>
      </div>
    </div>
  );
}
