'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, Eye, EyeOff, Loader2, Check, X } from 'lucide-react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

function SetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  // Password strength checks
  const checks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'Contains uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'Contains lowercase letter', valid: /[a-z]/.test(password) },
    { label: 'Contains a number', valid: /[0-9]/.test(password) },
    { label: 'Contains special character', valid: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];

  const allChecksPass = checks.every((c) => c.valid);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      toast.error('Invalid invite link.');
      return;
    }

    if (!allChecksPass) {
      toast.error('Please meet all password requirements.');
      return;
    }

    if (!passwordsMatch) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authApi.setPassword(token, password);
      const { token: authToken, user } = res.data.data;

      localStorage.setItem('pmt_token', authToken);
      localStorage.setItem('pmt_user', JSON.stringify(user));

      toast.success('Password set successfully! Welcome aboard!');
      router.push('/');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to set password.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center py-12">
        <p className="text-surface-300 text-lg">Invalid or missing invite token.</p>
        <p className="text-surface-500 mt-2">Please check your invite link or contact an admin.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-surface-300 mb-1.5">
          New Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20
                       text-white placeholder:text-surface-500 focus:outline-none
                       focus:ring-2 focus:ring-brand-500 focus:border-transparent
                       transition-all duration-200 pr-12"
            placeholder="Create a strong password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400
                       hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Password strength indicators */}
      {password.length > 0 && (
        <div className="space-y-2">
          {checks.map((check, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              {check.valid ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <X className="w-4 h-4 text-surface-500" />
              )}
              <span className={check.valid ? 'text-success' : 'text-surface-400'}>
                {check.label}
              </span>
            </div>
          ))}
        </div>
      )}

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-surface-300 mb-1.5">
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20
                     text-white placeholder:text-surface-500 focus:outline-none
                     focus:ring-2 focus:ring-brand-500 focus:border-transparent
                     transition-all duration-200"
          placeholder="Confirm your password"
          required
        />
        {confirmPassword.length > 0 && !passwordsMatch && (
          <p className="mt-1 text-sm text-danger">Passwords do not match.</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading || !allChecksPass || !passwordsMatch}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600
                   text-white font-semibold hover:from-brand-600 hover:to-brand-700
                   focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2
                   focus:ring-offset-surface-900 transition-all duration-200
                   disabled:opacity-50 disabled:cursor-not-allowed
                   shadow-lg shadow-brand-500/30"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            Setting Password...
          </span>
        ) : (
          'Set Password & Activate Account'
        )}
      </button>
    </form>
  );
}

export default function SetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4
                    bg-gradient-to-br from-surface-950 via-surface-900 to-brand-900">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-600/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                          bg-gradient-to-br from-brand-400 to-brand-600 mb-4 shadow-lg
                          shadow-brand-500/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Set Your Password</h1>
          <p className="text-surface-400 mt-1 text-sm">
            Create a secure password to activate your account
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20 shadow-2xl">
          <Suspense fallback={<div className="text-center text-white">Loading...</div>}>
            <SetPasswordForm />
          </Suspense>
        </div>
      </motion.div>
    </div>
  );
}
