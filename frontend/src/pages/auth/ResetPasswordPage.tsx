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
      <div className="mx-auto max-w-md rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7 sm:p-10 shadow-[var(--shadow-sm)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
          Credentials
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
          Set a new password
        </h1>

        {doneMessage ? (
          <div className="mt-6 space-y-5">
            <div
              role="status"
              className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4 text-sm text-[var(--color-success)]"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{doneMessage}</span>
            </div>
            <Link to={ROUTES.LOGIN} className="block">
              <Button variant="primary" fullWidth>
                Proceed to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            {serverError && (
              <p
                role="alert"
                className="rounded-[var(--radius-sm)] bg-[var(--color-danger-bg)] p-3 text-xs font-medium text-[var(--color-danger)]"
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
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
            >
              Update Password
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
