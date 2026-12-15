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
      <div className="mx-auto max-w-4xl grid grid-cols-1 lg:grid-cols-12 border border-[#1B0E0D] bg-white">
        <div className="lg:col-span-5 bg-[#1B0E0D] text-[#E3E2DE] p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="font-tech text-[10px] font-bold text-[#31EF07]">
              SECURITY // RECOVERY
            </p>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-bold uppercase leading-[0.9] text-[#E3E2DE]">
              RESET CREDENTIAL.
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-[#E3E2DE]/75">
            Enter your registered ShopCentral address to request credential recovery instructions.
          </p>
        </div>

        <div className="lg:col-span-7 bg-[#E3E2DE] p-7 sm:p-10">
          {submittedMessage ? (
            <div className="space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 border border-[#225C13] bg-[#E6F3E2] p-4 text-sm text-[#225C13]"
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
                  <Button variant="accent" fullWidth>
                    Return to Sign In
                  </Button>
                </Link>
              </div>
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
                variant="accent"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                loadingText="Sending request..."
              >
                Send Reset Link
              </Button>
            </form>
          )}

          <div className="mt-6 border-t border-[#D9D9D9] pt-5">
            <Link
              to={ROUTES.LOGIN}
              className="brutal-link inline-flex items-center gap-1.5 font-tech text-[10px] font-bold text-[#1B0E0D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
