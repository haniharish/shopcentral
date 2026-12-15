import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/utils/validation';
import { Button, Input } from '@/components/ui';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authService.resetPassword({
        token: values.token,
        password: values.password,
      });
      setDoneMessage(res.message);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to reset password. Please check your token.',
      );
    }
  };

  return (
    <section className="container-editorial py-12 lg:py-20">
      <div className="mx-auto max-w-4xl grid grid-cols-1 lg:grid-cols-12 border border-[#1B0E0D] bg-white">
        <div className="lg:col-span-5 bg-[#1B0E0D] text-[#E3E2DE] p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="font-tech text-[10px] font-bold text-[#31EF07]">
              CREDENTIALS // UPDATE
            </p>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-bold uppercase leading-[0.9] text-[#E3E2DE]">
              SET NEW PASSWORD.
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-[#E3E2DE]/75">
            Provide your reset token and configure a new 8+ character password.
          </p>
        </div>

        <div className="lg:col-span-7 bg-[#E3E2DE] p-7 sm:p-10">
          {doneMessage ? (
            <div className="space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 border border-[#225C13] bg-[#E6F3E2] p-4 text-sm text-[#225C13]"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{doneMessage}</span>
              </div>
              <Link to={ROUTES.LOGIN} className="block">
                <Button variant="accent" fullWidth>
                  Proceed to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {serverError && (
                <p
                  role="alert"
                  className="border border-[#C72A09] bg-[#FBE9E5] p-3 text-xs font-medium text-[#C72A09]"
                >
                  {serverError}
                </p>
              )}

              <Input
                label="Reset Token"
                type="text"
                placeholder="Paste token from email"
                required
                leftAddon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                error={errors.token?.message}
                {...register('token')}
              />

              <Input
                label="New Password"
                type="password"
                placeholder="At least 8 characters"
                required
                leftAddon={<Lock className="h-4 w-4" aria-hidden="true" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              required
              leftAddon={<Lock className="h-4 w-4" aria-hidden="true" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button
              type="submit"
              variant="accent"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
            >
              Update Password
            </Button>
          </form>
          )}
        </div>
      </div>
    </section>
  );
}
