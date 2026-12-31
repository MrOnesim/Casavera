import { useCallback, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { Mail, Lock, User as UserIcon, ArrowLeft, AlertCircle, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { isValidEmail } from '../lib/commerce';
import { subscribeNewsletter } from '../lib/storeService';

interface AuthViewProps {
  user: User | null;
  authReady: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onNavigateToHome: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthView({
  user,
  authReady,
  onLogin,
  onLogout,
  onNavigateToHome,
}: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (err) throw err;
        onLogin();
      } else if (mode === 'register') {
        if (password !== confirmPassword) {
          throw new Error('Las contraseñas no coinciden.');
        }
        if (password.length < 8) {
          throw new Error('La contraseña debe tener al menos 8 caracteres.');
        }
        const { error: err } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (err) throw err;
        setSuccess('Cuenta creada. Revisa tu correo para confirmar el registro.');
        setMode('login');
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setSuccess('Se ha enviado un enlace de restablecimiento a tu correo.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error inesperado. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  const requiredFields = (() => {
    if (mode === 'login') return ['Correo electrónico', 'Contraseña'];
    if (mode === 'register') return ['Nombre completo', 'Correo electrónico', 'Contraseña', 'Confirmar contraseña'];
    return ['Correo electrónico'];
  })();

  if (!authReady) {
    return (
      <main className="max-w-sm mx-auto px-5 py-20 text-center">
        <div className="animate-pulse flex h-8 w-8 items-center justify-center rounded-full bg-[#E5E5E0] mx-auto mb-4" />
        <p className="text-sm text-[#5A5A56]">Cargando sesión…</p>
      </main>
    );
  }

  if (user) {
    return (
      <main className="max-w-[760px] mx-auto px-5 py-16 text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <UserIcon className="h-8 w-8 text-[#A6894E]" aria-hidden="true" />
          <h1 className="font-serif-display text-2xl text-[#141413]">Mi cuenta</h1>
        </div>
        <p className="text-sm text-[#5A5A56] mb-8">
          Sesión iniciada como <strong className="text-[#141413]">{user.email}</strong>
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
        >
          Cerrar sesión
        </button>
        <button
          type="button"
          onClick={onNavigateToHome}
          className="mt-4 text-xs font-medium text-gold-text underline underline-offset-4 hover:text-gold-dark cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
        >
          Volver al catálogo
        </button>
      </main>
    );
  }

  const isLogin = mode === 'login';
  const isRegister = mode === 'register';

  return (
    <main className="max-w-[420px] mx-auto px-5 py-16">
      <div className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={onNavigateToHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5A56] hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Volver al inicio
        </button>
      </div>

      <div className="bg-white border border-[#E5E5E0] rounded-lg p-8 md:p-12 shadow-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif-display text-[clamp(1.75rem,4vw,2rem)] font-medium text-[#141413]">
            {isLogin ? 'Iniciar sesión' : isRegister ? 'Crear cuenta' : 'Restablecer contraseña'}
          </h1>
          <p className="mt-3 text-sm text-[#5A5A56]">
            {isLogin
              ? 'Accede a tu cuenta para ver tus pedidos y gestionar tu perfil.'
              : isRegister
              ? 'Regístrate para realizar un seguimiento de tus pedidos y guardar tus datos.'
              : 'Introduce tu correo electrónico para recibir el enlace de restablecimiento.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded bg-[#FCECEA] border border-[#FECACA] text-[11px] text-[#B91C1C] flex items-start gap-3">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] text-[#047857] flex items-start gap-3">
            <span className="flex-shrink-0 mt-0.5" aria-hidden="true">✓</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label htmlFor="auth-full-name" className="block text-xs font-medium text-[#141413] mb-1.5">
                Nombre completo <span className="text-gold-text" aria-hidden="true">*</span>
              </label>
              <input
                id="auth-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Juan Pérez"
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-xs font-mono focus-visible:outline-none focus-visible:border-[#141413] focus-visible:ring-2 focus-visible:ring-[#A6894E]"
                required
              />
            </div>
          )}
          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#141413] mb-1.5">
              Correo electrónico <span className="text-gold-text" aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.es"
              className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-xs font-mono focus-visible:outline-none focus-visible:border-[#141413] focus-visible:ring-2 focus-visible:ring-[#A6894E]"
              required
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#141413] mb-1.5">
              Contraseña <span className="text-gold-text" aria-hidden="true">*</span>
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-xs font-mono focus-visible:outline-none focus-visible:border-[#141413] focus-visible:ring-2 focus-visible:ring-[#A6894E]"
              required
              minLength={8}
            />
          </div>
          {isRegister && (
            <div>
              <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[#141413] mb-1.5">
                Confirmar contraseña <span className="text-gold-text" aria-hidden="true">*</span>
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-xs font-mono focus-visible:outline-none focus-visible:border-[#141413] focus-visible:ring-2 focus-visible:ring-[#A6894E]"
                required
                minLength={8}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            {loading ? 'Procesando…' : isLogin ? 'Iniciar sesión' : isRegister ? 'Crear cuenta' : 'Enviar enlace'}
          </button>

          {mode !== 'forgot' && (
            <p className="text-[11px] text-[#5A5A56] text-center">
              {isLogin ? (
                <>
                  ¿No tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="text-[#141413] font-medium underline underline-offset-2 hover:text-[#876E3A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
                  >
                    Regístrate
                  </button>
                </>
              ) : (
                <>
                  ¿Ya tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-[#141413] font-medium underline underline-offset-2 hover:text-[#876E3A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
                  >
                    Inicia sesión
                  </button>
                </>
              )}
              <br />
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-gold-text font-medium underline underline-offset-2 hover:text-gold-dark cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </p>
          )}
        </form>
      </div>
    </main>
  );
}

export type { AuthMode };
export { subscribeNewsletter };
