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
    <section className="container-editorial py-10 lg:py-16">
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-12 border border-[#1B0E0D] bg-white">
        {/* Left Dark Editorial Panel */}
        <div className="lg:col-span-5 bg-[#1B0E0D] text-[#E3E2DE] p-8 sm:p-10 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#1B0E0D]">
          <div>
            <p className="font-tech text-[10px] font-bold text-[#31EF07]">
              SEASON 04 // MEMBER ACCESS
            </p>
            <h1 className="mt-4 font-editorial text-5xl sm:text-6xl font-bold uppercase leading-[0.88] text-[#E3E2DE]">
              SIGN IN TO ARCHIVE.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#E3E2DE]/75">
              Access your persistent bag, saved addresses, order snapshots, and customer portal.
            </p>
          </div>
          <div className="border-t border-[#E3E2DE]/20 pt-4 font-tech text-[10px] text-[#E3E2DE]/70 space-y-1">
            <p>PROTOCOL // STATELESS BEARER JWT</p>
            <p>ENCRYPTION // BCRYPT SERVER AUTH</p>
          </div>
        </div>

        {/* Right Beige/Light Form Panel */}
        <div className="lg:col-span-7 bg-[#E3E2DE] p-7 sm:p-10">
          <div className="border-b border-[#1B0E0D] pb-4">
            <p className="font-tech text-[10px] font-bold text-[#C72A09]">
              CREDENTIALS // PORTAL
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
              Sign in to ShopCentral
            </h2>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 border border-[#C72A09] bg-[#FBE9E5] p-3.5 text-xs font-medium text-[#C72A09]"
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
                  className="p-1 text-[#594D4A] hover:text-[#1B0E0D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#1B0E0D] cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#C72A09]"
                  {...register('rememberSession')}
                />
                <span>Keep session active</span>
              </label>

              <Link
                to={ROUTES.FORGOT_PASSWORD}
                className="brutal-link font-tech text-[10px] font-bold text-[#C72A09]"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              loadingText="Signing in..."
            >
              Sign In
            </Button>
          </form>

          {APP_CONFIG.useMockApi && (
            <div className="mt-6 border border-[#1B0E0D] bg-white p-4 text-xs">
              <p className="font-tech text-[10px] font-bold text-[#1B0E0D]">
                DEMO MODE ACCOUNTS
              </p>
              <p className="mt-1 text-[#594D4A]">
                Pre-seeded accounts for verifying customer and admin flows:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('clara@shopcentral.example', 'Customer@123')}
                  className="border border-[#1B0E0D] bg-[#E3E2DE] px-2.5 py-1.5 font-tech text-[10px] font-bold text-[#1B0E0D] hover:bg-[#1B0E0D] hover:text-[#31EF07] cursor-pointer transition-colors"
                >
                  Use Demo Customer
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@shopcentral.example', 'Admin@123')}
                  className="border border-[#1B0E0D] bg-[#E3E2DE] px-2.5 py-1.5 font-tech text-[10px] font-bold text-[#1B0E0D] hover:bg-[#1B0E0D] hover:text-[#31EF07] cursor-pointer transition-colors"
                >
                  Use Demo Admin
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 border-t border-[#D9D9D9] pt-5 text-center text-sm text-[#594D4A]">
            New to ShopCentral?{' '}
            <Link
              to={ROUTES.REGISTER}
              className="brutal-link font-tech text-xs font-bold text-[#1B0E0D]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
