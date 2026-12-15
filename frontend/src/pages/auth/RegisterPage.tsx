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
    <section className="container-editorial py-10 lg:py-16">
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-12 border border-[#1B0E0D] bg-white">
        {/* Left Dark Editorial Panel */}
        <div className="lg:col-span-5 bg-[#1B0E0D] text-[#E3E2DE] p-8 sm:p-10 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#1B0E0D]">
          <div>
            <p className="font-tech text-[10px] font-bold text-[#31EF07]">
              SEASON 04 // NEW MEMBERSHIP
            </p>
            <h1 className="mt-4 font-editorial text-5xl sm:text-6xl font-bold uppercase leading-[0.88] text-[#E3E2DE]">
              CREATE ACCOUNT.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#E3E2DE]/75">
              Unlock server-persisted bags, saved shipping destinations, wishlist archiving, and
              order tracking.
            </p>
          </div>
          <div className="border-t border-[#E3E2DE]/20 pt-4 font-tech text-[10px] text-[#E3E2DE]/70 space-y-1">
            <p>ROLE // CUSTOMER ACCOUNT</p>
            <p>VALIDATION // SERVER-ENFORCED</p>
          </div>
        </div>

        {/* Right Beige Form Panel */}
        <div className="lg:col-span-7 bg-[#E3E2DE] p-7 sm:p-10">
          <div className="border-b border-[#1B0E0D] pb-4">
            <p className="font-tech text-[10px] font-bold text-[#C72A09]">
              REGISTRATION // S.04
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
              Member Details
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
                  className="p-1 text-[#594D4A] hover:text-[#1B0E0D] cursor-pointer"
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
              <label className="flex items-start gap-2.5 text-xs text-[#1B0E0D] cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#C72A09]"
                  {...register('acceptTerms')}
                />
                <span>
                  I agree to the{' '}
                  <Link to={ROUTES.TERMS} className="underline hover:text-[#C72A09]">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to={ROUTES.PRIVACY} className="underline hover:text-[#C72A09]">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.acceptTerms && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#C72A09]">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              loadingText="Creating account..."
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 border-t border-[#D9D9D9] pt-5 text-center text-sm text-[#594D4A]">
            Already have an account?{' '}
            <Link
              to={ROUTES.LOGIN}
              className="brutal-link font-tech text-xs font-bold text-[#1B0E0D]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
