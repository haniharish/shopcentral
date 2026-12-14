import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { APP_CONFIG, ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useCartStore, useUIStore, useWishlistStore } from '@/store';
import { loginSchema, type LoginFormValues } from '@/utils/validation';
import { Button, Input } from '@/components/ui';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((state) => state.setUser);
  const notify = useUIStore((state) => state.notify);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberSession: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await authService.login({
        email: values.email,
        password: values.password,
      });
      setUser(response.user);
      if (!APP_CONFIG.useMockApi) {
        await Promise.allSettled([
          useCartStore.getState().mergeGuestCartAndSync(),
          useWishlistStore.getState().syncFromServer(),
        ]);
      }
      notify('success', `Welcome back, ${response.user.fullName.split(' ')[0]}`);

      if (from && !from.startsWith('/login')) {
        navigate(from, { replace: true });
      } else if (response.user.role === 'ADMIN') {
        navigate(ROUTES.ADMIN, { replace: true });
      } else {
        navigate(ROUTES.ACCOUNT, { replace: true });
      }
    } catch (err) {
      const message =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to sign in. Please verify your email and password.';
      setServerError(message);
    }
  };

  const fillDemoAccount = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setServerError(null);
  };

  return (
    <section className="container-editorial py-12 lg:py-20">
      <div className="mx-auto max-w-md rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7 sm:p-10 shadow-[var(--shadow-sm)]">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
            Account Access
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Sign in to ShopCentral
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted-text)]">
            Access your saved addresses, order history, and checkout.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3.5 text-xs font-medium text-[var(--color-danger)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            leftAddon={<Mail className="h-4 w-4" aria-hidden="true" />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            leftAddon={<Lock className="h-4 w-4" aria-hidden="true" />}
            rightAddon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1 text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[var(--color-charcoal)] cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)]"
                {...register('rememberSession')}
              />
              <span>Keep session active</span>
            </label>

            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="font-semibold text-[var(--color-terracotta-text)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="Signing in..."
          >
            Sign In
          </Button>
        </form>

        {APP_CONFIG.useMockApi && (
          <div className="mt-6 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/75 p-4 text-xs">
            <p className="font-semibold uppercase tracking-[0.1em] text-[var(--color-charcoal)]">
              Demo Mode Accounts
            </p>
            <p className="mt-1 text-[var(--color-muted-text)]">
              Pre-seeded accounts for verifying customer and admin flows:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('clara@shopcentral.example', 'Customer@123')}
                className="rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-white px-2.5 py-1.5 font-medium text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)] cursor-pointer"
              >
                Use Demo Customer
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@shopcentral.example', 'Admin@123')}
                className="rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-white px-2.5 py-1.5 font-medium text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)] cursor-pointer"
              >
                Use Demo Admin
              </button>
            </div>
          </div>
        )}

        <p className="mt-6 border-t border-[var(--color-border)] pt-5 text-center text-sm text-[var(--color-muted-text)]">
          New to ShopCentral?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-semibold text-[var(--color-charcoal)] underline underline-offset-4 hover:text-[var(--color-terracotta-text)]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
