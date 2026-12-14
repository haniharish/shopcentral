import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { APP_CONFIG, ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useCartStore, useUIStore, useWishlistStore } from '@/store';
import { registerSchema, type RegisterFormValues } from '@/utils/validation';
import { Button, Input } from '@/components/ui';

export function RegisterPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const notify = useUIStore((state) => state.notify);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const response = await authService.register({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
      setUser(response.user);
      if (!APP_CONFIG.useMockApi) {
        await Promise.allSettled([
          useCartStore.getState().mergeGuestCartAndSync(),
          useWishlistStore.getState().syncFromServer(),
        ]);
      }
      notify('success', 'Account created', `Welcome to ShopCentral, ${response.user.fullName}.`);
      navigate(ROUTES.ACCOUNT, { replace: true });
    } catch (err) {
      const message =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to complete registration. Please try again.';
      setServerError(message);
    }
  };

  return (
    <section className="container-editorial py-12 lg:py-16">
      <div className="mx-auto max-w-md rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7 sm:p-10 shadow-[var(--shadow-sm)]">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
            New Membership
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted-text)]">
            Enjoy faster checkout, saved shipping addresses, and order tracking.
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
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Clara Vance"
            required
            leftAddon={<User className="h-4 w-4" aria-hidden="true" />}
            error={errors.fullName?.message}
            {...register('fullName')}
          />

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
            label="Phone Number (Optional)"
            type="tel"
            autoComplete="tel"
            placeholder="+1 (555) 010-2400"
            leftAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use 8+ characters with at least one uppercase letter and one number."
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

          <Input
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            required
            leftAddon={<Lock className="h-4 w-4" aria-hidden="true" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div>
            <label className="flex items-start gap-2.5 text-xs text-[var(--color-dark-text)] cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)]"
                {...register('acceptTerms')}
              />
              <span>
                I agree to the{' '}
                <Link to={ROUTES.TERMS} className="underline hover:text-[var(--color-terracotta-text)]">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to={ROUTES.PRIVACY} className="underline hover:text-[var(--color-terracotta-text)]">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-danger)]">
                {errors.acceptTerms.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="Creating account..."
          >
            Create Account
          </Button>
        </form>

        <p className="mt-6 border-t border-[var(--color-border)] pt-5 text-center text-sm text-[var(--color-muted-text)]">
          Already have an account?{' '}
          <Link
            to={ROUTES.LOGIN}
            className="font-semibold text-[var(--color-charcoal)] underline underline-offset-4 hover:text-[var(--color-terracotta-text)]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
