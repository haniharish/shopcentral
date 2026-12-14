import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { adminKeys, productKeys, useAdminCategoriesQuery } from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { getErrorMessage } from '@/services/api/error';
import { useUIStore } from '@/store';
import type { Category } from '@/types';
import { Button, Input, Modal } from '@/components/ui';
import { ProductImage } from '@/components/product';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const notify = useUIStore((state) => state.notify);
  const { data: categories = [] } = useAdminCategoriesQuery();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/cat-home.jpg');
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImageUrl('/images/cat-home.jpg');
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description);
    setImageUrl(category.imageUrl);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      notify('warning', 'Missing fields', 'Category name and description are required.');
      return;
    }

    setSaving(true);
    try {
      await adminService.saveCategory({
        id: editing?.id,
        name,
        description,
        imageUrl,
      });
      await queryClient.invalidateQueries({ queryKey: adminKeys.categories });
      await queryClient.invalidateQueries({ queryKey: productKeys.categories });
      notify('success', editing ? 'Category updated' : 'Category created', name);
      setModalOpen(false);
    } catch (err) {
      notify('error', 'Failed to save category', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Taxonomy
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Categories
          </h1>
        </div>
        <Button variant="primary" onClick={openNew} leftIcon={<Plus className="h-4 w-4" />}>
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <article
            key={cat.id}
            className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white overflow-hidden"
          >
            <div>
              <ProductImage src={cat.imageUrl} alt={cat.name} aspectClassName="aspect-[16/9]" />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                    {cat.name}
                  </h2>
                  <span className="text-xs font-semibold tabular-nums text-[var(--color-muted-text)]">
                    {cat.productCount} products
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted-text)]">
                  {cat.description}
                </p>
              </div>
            </div>

            <div className="border-t border-[var(--color-border)] px-5 py-3 flex items-center justify-between">
              <span className="text-[11px] font-mono text-[var(--color-subtle-text)]">
                /{cat.slug}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openEdit(cat)}
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
              >
                Edit
              </Button>
            </div>
          </article>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <Input
            label="Cover Image Path or URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saving}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
