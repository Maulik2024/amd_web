import { ProductForm } from '@/components/admin/product-form';

export default function NewProductPage() {
  return (
    <div>
      <h1 className="font-display text-3xl text-ink mb-8">Add Product</h1>
      <ProductForm />
    </div>
  );
}
