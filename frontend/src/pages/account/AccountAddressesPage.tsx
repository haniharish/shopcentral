import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { getErrorMessage } from '@/services/api/error';
import { useAuthStore, useUIStore } from '@/store';
import type { Address } from '@/types';
import { AccountShell } from '@/components/account/AccountShell';
import { Badge, Button, ConfirmDialog, EmptyState, Input, Modal } from '@/components/ui';

const addressSchema = z.object({
  label: z.string().trim().min(2, 'Label is required (e.g. Home or Studio).'),
  recipientName: z.string().trim().min(2, 'Recipient name is required.'),
  phone: z.string().trim().regex(/^[+\d\s()-]{7,20}$/, 'Enter a valid phone number.'),
  addressLine1: z.string().trim().min(5, 'Street address is required.'),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required.'),
  state: z.string().trim().min(2, 'State / Province is required.'),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9\s-]{3,12}$/, 'Enter a valid postal code.'),
  country: z.string().trim().min(2, 'Country is required.'),
  isDefault: z.boolean(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

export function AccountAddressesPage() {
  const { user } = useAuthStore();
  const notify = useUIStore((state) => state.notify);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: '',
      recipientName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: false,
    },
  });

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    authService
      .getAddresses(user.id)
      .then(setAddresses)
      .finally(() => setLoading(false));
  }, [user]);

  const openNewModal = () => {
    setEditingAddress(null);
    reset({
      label: '',
      recipientName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingAddress(address);
    reset({
      label: address.label,
      recipientName: address.recipientName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 ?? '',
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: AddressFormValues) => {
    if (!user) return;
    try {
      const updated = await authService.saveAddress(user.id, {
        ...values,
        id: editingAddress?.id,
        addressLine2: values.addressLine2 || undefined,
      });
      setAddresses(updated);
      setModalOpen(false);
      notify(
        'success',
        editingAddress ? 'Address updated' : 'Address saved',
        `${values.label} saved to your address book.`,
      );
    } catch (err) {
      notify('error', 'Failed to save address', getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !deleteTarget) return;
    try {
      const updated = await authService.deleteAddress(user.id, deleteTarget.id);
      setAddresses(updated);
      notify('info', 'Address removed', `${deleteTarget.label} deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      notify('error', 'Failed to remove address', getErrorMessage(err));
    }
  };

  return (
    <AccountShell
      title="Address Book"
      subtitle="Manage saved shipping destinations for streamlined checkout."
      breadcrumbs={[{ label: 'Account', to: ROUTES.ACCOUNT }, { label: 'Addresses' }]}
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button
            variant="primary"
            onClick={openNewModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add New Address
          </Button>
        </div>

        {!loading && addresses.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-6 w-6" aria-hidden="true" />}
            title="No saved addresses yet"
            description="Save a shipping address to prefill your details during checkout."
            action={
              <Button variant="primary" onClick={openNewModal}>
                Add Shipping Address
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => (
              <article
                key={addr.id}
                className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                      {addr.label}
                    </h2>
                    {addr.isDefault && <Badge variant="sage">Default</Badge>}
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[var(--color-charcoal)]">
                    {addr.recipientName}
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-muted-text)]">
                    {addr.addressLine1}
                    {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                    <br />
                    {addr.city}, {addr.state} {addr.postalCode}
                    <br />
                    {addr.country}
                  </p>
                  <p className="mt-2 text-xs text-[var(--color-muted-text)]">{addr.phone}</p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[var(--color-border)] pt-3.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(addr)}
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(addr)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" />}
                    className="text-[var(--color-danger)]"
                  >
                    Remove
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAddress ? 'Edit Shipping Address' : 'Add Shipping Address'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Address Label"
              placeholder="Primary Residence"
              required
              error={errors.label?.message}
              {...register('label')}
            />
            <Input
              label="Recipient Name"
              required
              error={errors.recipientName?.message}
              {...register('recipientName')}
            />
            <Input
              label="Phone Number"
              required
              containerClassName="sm:col-span-2"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Address Line 1"
              required
              containerClassName="sm:col-span-2"
              error={errors.addressLine1?.message}
              {...register('addressLine1')}
            />
            <Input
              label="Address Line 2 (Optional)"
              containerClassName="sm:col-span-2"
              error={errors.addressLine2?.message}
              {...register('addressLine2')}
            />
            <Input label="City" required error={errors.city?.message} {...register('city')} />
            <Input
              label="State / Province"
              required
              error={errors.state?.message}
              {...register('state')}
            />
            <Input
              label="Postal Code"
              required
              error={errors.postalCode?.message}
              {...register('postalCode')}
            />
            <Input
              label="Country"
              required
              error={errors.country?.message}
              {...register('country')}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[var(--color-charcoal)] cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)]"
              {...register('isDefault')}
            />
            <span>Set as default shipping address</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete address?"
        description={`Remove "${deleteTarget?.label}" from your saved address book?`}
        confirmLabel="Remove"
      />
    </AccountShell>
  );
}
