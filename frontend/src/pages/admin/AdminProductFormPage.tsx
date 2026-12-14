import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import {
  adminKeys,
  productKeys,
  useAdminCategoriesQuery,
  useAdminProductDetailQuery,
} from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { useUIStore } from '@/store';
import { Button, Input, Select } from '@/components/ui';

const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required.'),
  shortDescription: z.string().trim().max(160).optional(),
  description: z.string().trim().min(10, 'Provide a fuller product description.'),
  categoryId: z.string().min(1, 'Category is required.'),
  price: z.coerce.number().positive('Price must be greater than zero.'),
  originalPrice: z
    .union([z.coerce.number().nonnegative(), z.literal('')])
    .optional(),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative.'),
  sku: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1, 'Primary image URL or path is required.'),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']),
  featured: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function AdminProductFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notify = useUIStore((state) => state.notify);

  const { data: categories = [] } = useAdminCategoriesQuery();
  const { data: existingProduct } = useAdminProductDetailQuery(id);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      shortDescription: '',
      description: '',
      categoryId: categories[0]?.id ?? 'cat-fashion',
      price: 100,
      originalPrice: '',
      stock: 10,
      sku: '',
      imageUrl: '/images/prod-stoneware-pitcher.jpg',
      status: 'ACTIVE',
      featured: false,
    },
  });

  useEffect(() => {
    if (!isEditing && categories.length > 0) {
      const currentCategoryId = getValues('categoryId');
      if (!categories.some((c) => c.id === currentCategoryId)) {
        setValue('categoryId', categories[0].id);
      }
    }
  }, [isEditing, categories, getValues, setValue]);

  useEffect(() => {
    if (existingProduct) {
      reset({
        name: existingProduct.name,
        shortDescription: existingProduct.shortDescription,
        description: existingProduct.description,
        categoryId: existingProduct.categoryId,
        price: existingProduct.price,
        originalPrice: existingProduct.originalPrice ?? '',
        stock: existingProduct.stock,
        sku: existingProduct.sku,
        imageUrl: existingProduct.images[0] ?? '/images/prod-stoneware-pitcher.jpg',
        status: existingProduct.status,
        featured: Boolean(existingProduct.featured),
      });
    }
  }, [existingProduct, reset]);

  const onSubmit = async (values: ProductFormValues) => {
    const payload = {
      name: values.name,
      shortDescription: values.shortDescription || undefined,
      description: values.description,
      categoryId: values.categoryId,
      price: values.price,
      originalPrice:
        typeof values.originalPrice === 'number' && values.originalPrice > values.price
          ? values.originalPrice
          : undefined,
      stock: values.stock,
      sku: values.sku || undefined,
      images: [values.imageUrl],
      status: values.status,
      featured: values.featured,
    };

    try {
      if (isEditing && id) {
        await adminService.updateProduct(id, payload);
        if (existingProduct && values.stock !== existingProduct.stock) {
          await adminService.adjustInventory(
            id,
            values.stock,
            'Updated via product editor',
            'Admin',
          );
        }
        notify('success', 'Product updated', `${values.name} has been updated.`);
      } else {
        await adminService.createProduct(payload);
        notify('success', 'Product created', `${values.name} added to catalog.`);
      }

      await queryClient.invalidateQueries({ queryKey: adminKeys.products });
      await queryClient.invalidateQueries({ queryKey: adminKeys.inventory });
      await queryClient.invalidateQueries({ queryKey: adminKeys.dashboard });
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      navigate(ROUTES.ADMIN_PRODUCTS);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to save product.';
      notify('error', 'Save failed', msg);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to={ROUTES.ADMIN_PRODUCTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            {isEditing ? 'Edit Product' : 'New Product'}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Product Name"
            required
            containerClassName="sm:col-span-2"
            error={errors.name?.message}
            {...register('name')}
          />

          <Select
            label="Department"
            required
            options={categories.map((c) => ({ label: c.name, value: c.id }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />

          <Select
            label="Status"
            required
            options={[
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Draft', value: 'DRAFT' },
              { label: 'Archived', value: 'ARCHIVED' },
            ]}
            error={errors.status?.message}
            {...register('status')}
          />

          <Input
            label="Price (USD)"
            type="number"
            step="0.01"
            required
            error={errors.price?.message}
            {...register('price')}
          />

          <Input
            label="Original Price (Optional)"
            type="number"
            step="0.01"
            error={errors.originalPrice?.message}
            {...register('originalPrice')}
          />

          <Input
            label="Stock Quantity"
            type="number"
            required
            error={errors.stock?.message}
            {...register('stock')}
          />

          <Input
            label="SKU"
            placeholder="SC-FSH-204"
            error={errors.sku?.message}
            {...register('sku')}
          />

          <Input
            label="Primary Image Path or URL"
            required
            containerClassName="sm:col-span-2"
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />

          <Input
            label="Short Tagline (Optional)"
            containerClassName="sm:col-span-2"
            error={errors.shortDescription?.message}
            {...register('shortDescription')}
          />

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label
              htmlFor="prod-description"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-charcoal)]"
            >
              Description *
            </label>
            <textarea
              id="prod-description"
              rows={4}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-3.5 text-sm text-[var(--color-dark-text)] focus:border-[var(--color-charcoal)] focus:outline-none"
              {...register('description')}
            />
            {errors.description && (
              <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[var(--color-charcoal)] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)]"
            {...register('featured')}
          />
          <span>Feature this product in homepage capsule</span>
        </label>

        <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-5">
          <Link to={ROUTES.ADMIN_PRODUCTS}>
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
