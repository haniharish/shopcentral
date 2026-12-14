import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useUIStore } from '@/store';
import { formatDate } from '@/utils';
import { AccountShell } from '@/components/account/AccountShell';
import { Button, Input } from '@/components/ui';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[+\d\s()-]{7,20}$/.test(val), 'Enter a valid phone number.'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function AccountProfilePage() {
  const { user, setUser } = useAuthStore();
  const notify = useUIStore((state) => state.notify);
  const [savedNotice, setSavedNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    setSavedNotice(false);
    try {
      const updated = await authService.updateProfile(user.id, {
        fullName: values.fullName,
        phone: values.phone || undefined,
      });
      setUser(updated);
      setSavedNotice(true);
      notify('success', 'Profile updated', 'Your contact details have been saved.');
    } catch (err) {
      notify(
        'error',
        'Update failed',
        err instanceof Error ? err.message : 'Unable to save profile changes.',
      );
    }
  };

  return (
    <AccountShell
      title="My Profile"
      subtitle="Update your contact name and phone number."
      breadcrumbs={[{ label: 'Account', to: ROUTES.ACCOUNT }, { label: 'My Profile' }]}
    >
      <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 sm:p-8 max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4 text-xs text-[var(--color-muted-text)]">
          <span>Account Role: {user?.role}</span>
          <span>Member since {user?.createdAt ? formatDate(user.createdAt) : '—'}</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label="Full Name"
            required
            error={errors.fullName?.message}
            {...register('fullName')}
          />

          <Input
            label="Email Address"
            type="email"
            value={user?.email ?? ''}
            disabled
            hint="Email address changes are managed through account security verification."
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="+1 (555) 014-2890"
            error={errors.phone?.message}
            {...register('phone')}
          />

          {savedNotice && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-success)]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Changes saved successfully.</span>
            </p>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              loadingText="Saving..."
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </AccountShell>
  );
}
