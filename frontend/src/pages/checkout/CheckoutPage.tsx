import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { APP_CONFIG, ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { orderService } from '@/services/order/orderService';
import { useAuthStore, useCartStore, useUIStore } from '@/store';
import type { Address, DeliveryMethod, PaymentMethod } from '@/types';
import { formatCurrency } from '@/utils';
import { checkoutSchema, type CheckoutFormValues } from '@/utils/validation';
import { Breadcrumbs } from '@/components/navigation';
import { Button, EmptyState, Input } from '@/components/ui';
import { ProductImage } from '@/components/product';
import { orderKeys, productKeys } from '@/hooks';

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore((state) => state.getSubtotal());
  const clearCart = useCartStore((state) => state.clearCart);
  const notify = useUIStore((state) => state.notify);

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      deliveryMethod: 'STANDARD',
      paymentMethod: 'DEMO_CARD',
      promoCode: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (!user) return;
    authService
      .getAddresses(user.id)
      .then((list) => {
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) {
          setValue('fullName', def.recipientName);
          setValue('phone', def.phone);
          setValue('addressLine1', def.addressLine1);
          setValue('addressLine2', def.addressLine2 ?? '');
          setValue('city', def.city);
          setValue('state', def.state);
          setValue('postalCode', def.postalCode);
          setValue('country', def.country);
        }
      })
      .catch(() => {
        // Ignore address prefill errors gracefully
      });
  }, [user, setValue]);

  const deliveryMethod = watch('deliveryMethod');
  const paymentMethod = watch('paymentMethod');
  const promoCode = watch('promoCode') ?? '';

  const shippingFee =
    items.length === 0
      ? 0
      : deliveryMethod === 'EXPRESS'
        ? APP_CONFIG.expressShippingFee
        : subtotal >= APP_CONFIG.freeShippingThreshold
          ? 0
          : APP_CONFIG.standardShippingFee;

  const promoDiscount =
    promoCode.trim().toUpperCase() === 'WELCOME10'
      ? Number((subtotal * 0.1).toFixed(2))
      : 0;

  const estimatedTotal = Number(Math.max(0, subtotal + shippingFee - promoDiscount).toFixed(2));

  const applySavedAddress = (address: Address) => {
    setValue('fullName', address.recipientName, { shouldValidate: true });
    setValue('phone', address.phone, { shouldValidate: true });
    setValue('addressLine1', address.addressLine1, { shouldValidate: true });
    setValue('addressLine2', address.addressLine2 ?? '');
    setValue('city', address.city, { shouldValidate: true });
    setValue('state', address.state, { shouldValidate: true });
    setValue('postalCode', address.postalCode, { shouldValidate: true });
    setValue('country', address.country, { shouldValidate: true });
  };

  if (items.length === 0) {
    return (
      <section className="container-editorial py-16">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="Your shopping bag is empty"
          description="Add items to your shopping bag before proceeding to checkout."
          action={
            <Link to={ROUTES.SHOP}>
              <Button variant="primary">Browse Catalog</Button>
            </Link>
          }
        />
      </section>
    );
  }

  const onSubmit = async (values: CheckoutFormValues) => {
    if (!user) return;
    setServerError(null);

    try {
      const createdOrder = await orderService.createOrder(
        {
          shippingAddress: {
            fullName: values.fullName,
            email: values.email,
            phone: values.phone,
            addressLine1: values.addressLine1,
            addressLine2: values.addressLine2 || undefined,
            city: values.city,
            state: values.state,
            postalCode: values.postalCode,
            country: values.country,
          },
          deliveryMethod: values.deliveryMethod,
          paymentMethod: values.paymentMethod,
          promoCode: values.promoCode || undefined,
          notes: values.notes || undefined,
        },
        items,
        user,
      );

      clearCart();
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      await queryClient.invalidateQueries({ queryKey: orderKeys.myOrders(user.id) });
      notify('success', 'Order placed', `Reference ${createdOrder.orderNumber}`);
      navigate(ROUTES.ORDER_SUCCESS, {
        replace: true,
        state: { order: createdOrder },
      });
    } catch (err) {
      const errorMessage =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to submit order. Please verify stock and payment selection.';

      const errorCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: string }).code)
          : 'ORDER_FAILED';

      if (errorCode === 'PAYMENT_PROVIDER_UNCONFIGURED') {
        setServerError(errorMessage);
        return;
      }

      navigate(ROUTES.ORDER_FAILURE, {
        state: { reason: errorMessage, code: errorCode },
      });
    }
  };

  return (
    <section className="container-editorial py-10 lg:py-14">
      <Breadcrumbs items={[{ label: 'Shopping Bag', to: ROUTES.CART }, { label: 'Checkout' }]} />

      <div className="mt-6 border-b border-[var(--color-border)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
          Order Fulfillment
        </p>
        <h1 className="mt-1.5 font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
          Checkout
        </h1>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-7 space-y-8">
          {/* A. Contact Information */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Email Address"
                type="email"
                required
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Phone Number"
                type="tel"
                required
                containerClassName="sm:col-span-2"
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>
          </div>

          {/* B. Shipping Address */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
                2. Shipping Address
              </h2>
              {savedAddresses.length > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted-text)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Saved addresses available
                </span>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/70 px-3 py-1.5 text-left text-xs hover:border-[var(--color-charcoal)] cursor-pointer"
                  >
                    <span className="font-semibold text-[var(--color-charcoal)]">{addr.label}</span>
                    <span className="ml-1.5 text-[var(--color-muted-text)]">
                      ({addr.city}, {addr.state})
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Street Address"
                required
                placeholder="420 Mercer Street"
                containerClassName="sm:col-span-2"
                error={errors.addressLine1?.message}
                {...register('addressLine1')}
              />
              <Input
                label="Apartment / Suite (Optional)"
                placeholder="Apt 4B"
                containerClassName="sm:col-span-2"
                error={errors.addressLine2?.message}
                {...register('addressLine2')}
              />
              <Input
                label="City"
                required
                error={errors.city?.message}
                {...register('city')}
              />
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
          </div>

          {/* C. Delivery Method */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
              3. Delivery Method
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'STANDARD' as DeliveryMethod,
                    title: 'Standard Delivery',
                    desc: 'Estimated 3–5 business days (Demo schedule)',
                    cost:
                      subtotal >= APP_CONFIG.freeShippingThreshold
                        ? 'Complimentary'
                        : formatCurrency(APP_CONFIG.standardShippingFee),
                  },
                  {
                    id: 'EXPRESS' as DeliveryMethod,
                    title: 'Express Courier',
                    desc: 'Estimated 1–2 business days (Demo schedule)',
                    cost: formatCurrency(APP_CONFIG.expressShippingFee),
                  },
                ] as const
              ).map((option) => {
                const selected = deliveryMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-colors ${
                      selected
                        ? 'border-[var(--color-charcoal)] bg-[var(--color-warm-ivory)]/60'
                        : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <input
                      type="radio"
                      value={option.id}
                      className="mt-1 accent-[var(--color-charcoal)]"
                      {...register('deliveryMethod')}
                    />
                    <div className="flex-1 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--color-charcoal)]">
                          {option.title}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--color-charcoal)]">
                          {option.cost}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-muted-text)]">{option.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* D. Payment Selection */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
                4. Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted-text)]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                No card numbers stored
              </span>
            </div>

            <div className="space-y-3">
              {(
                [
                  {
                    id: 'DEMO_CARD' as PaymentMethod,
                    title: 'Demo Checkout Authorization (Demo Mode)',
                    desc: 'Simulates an approved checkout transaction for Part 1 frontend verification without collecting card numbers.',
                  },
                  {
                    id: 'CASH_ON_DELIVERY' as PaymentMethod,
                    title: 'Cash on Delivery',
                    desc: 'Settle payment directly upon courier handoff where supported.',
                  },
                  {
                    id: 'ONLINE_GATEWAY_PENDING' as PaymentMethod,
                    title: 'Online Payment Gateway (Pending Backend Integration)',
                    desc: 'Placeholder for Stripe / Razorpay server-side PaymentIntent orchestration in Part 2.',
                  },
                ] as const
              ).map((option) => {
                const selected = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-colors ${
                      selected
                        ? 'border-[var(--color-charcoal)] bg-[var(--color-warm-ivory)]/60'
                        : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <input
                      type="radio"
                      value={option.id}
                      className="mt-1 accent-[var(--color-charcoal)]"
                      {...register('paymentMethod')}
                    />
                    <div className="text-sm">
                      <div className="flex items-center gap-2 font-semibold text-[var(--color-charcoal)]">
                        <CreditCard className="h-4 w-4 text-[var(--color-terracotta)]" aria-hidden="true" />
                        <span>{option.title}</span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-muted-text)]">{option.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <Input
              label="Delivery Notes (Optional)"
              placeholder="Gate instructions or preferred drop-off location"
              error={errors.notes?.message}
              {...register('notes')}
            />
          </div>
        </div>

        {/* E. Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-5">
          <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
            Order Summary
          </h2>

          <div className="divide-y divide-[var(--color-border)] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3.5 py-3">
                <div className="w-14 shrink-0">
                  <ProductImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    aspectClassName="aspect-[4/5]"
                    className="rounded-[var(--radius-xs)] border border-[var(--color-border)]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--color-charcoal)]">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-[var(--color-muted-text)] tabular-nums">
                    Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums text-[var(--color-charcoal)]">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-[var(--color-border)] pt-4">
            <Input
              label="Promo Code (Optional)"
              placeholder="Try WELCOME10 in demo mode"
              error={errors.promoCode?.message}
              {...register('promoCode')}
            />
            {promoDiscount > 0 && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-success)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WELCOME10 applied (-{formatCurrency(promoDiscount)})</span>
              </p>
            )}
          </div>

          <dl className="space-y-2.5 border-y border-[var(--color-border)] py-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted-text)]">Subtotal</dt>
              <dd className="font-medium tabular-nums">{formatCurrency(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-[var(--color-muted-text)]">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Shipping ({deliveryMethod === 'EXPRESS' ? 'Express' : 'Standard'})</span>
              </dt>
              <dd className="font-medium tabular-nums">
                {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}
              </dd>
            </div>
            {promoDiscount > 0 && (
              <div className="flex items-center justify-between text-[var(--color-success)]">
                <dt>Promo Discount</dt>
                <dd className="font-medium tabular-nums">-{formatCurrency(promoDiscount)}</dd>
              </div>
            )}
          </dl>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-charcoal)]">
              Total
            </span>
            <span className="font-editorial text-3xl font-semibold tabular-nums text-[var(--color-charcoal)]">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="Validating & placing order..."
          >
            Place Order · {formatCurrency(estimatedTotal)}
          </Button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--color-muted-text)]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-sage-deep)]" aria-hidden="true" />
            <span>
              Totals and stock are verified authoritatively upon submission before an order number is
              issued.
            </span>
          </p>
        </aside>
      </form>
    </section>
  );
}
