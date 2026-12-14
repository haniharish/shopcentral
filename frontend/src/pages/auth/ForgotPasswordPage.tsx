import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/utils/validation';
import { Button, Input } from '@/components/ui';

export function ForgotPasswordPage() {
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authService.requestPasswordReset(values);
      setSubmittedMessage(res.message);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to process password reset request.',
      );
    }
  };

  return (
    <section className="container-editorial py-12 lg:py-20">
      <div className="mx-auto max-w-md rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7 sm:p-10 shadow-[var(--shadow-sm)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
          Recovery
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]">
          Enter the email associated with your ShopCentral account to request a reset link.
        </p>

        {submittedMessage ? (
          <div className="mt-6 space-y-5">
            <div
              role="status"
              className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4 text-sm text-[var(--color-success)]"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{submittedMessage}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={ROUTES.RESET_PASSWORD} className="flex-1">
                <Button variant="outline" fullWidth>
                  Have a reset token?
                </Button>
              </Link>
              <Link to={ROUTES.LOGIN} className="flex-1">
                <Button variant="primary" fullWidth>
                  Return to Sign In
                </Button>
              </Link>
            </div>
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
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              required
              leftAddon={<Mail className="h-4 w-4" aria-hidden="true" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              loadingText="Sending request..."
            >
              Send Reset Link
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-[var(--color-border)] pt-5">
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
