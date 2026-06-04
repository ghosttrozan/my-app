import { getProducts } from "@/actions/products";
import { ProductManager } from "@/components/products/product-manager";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Products</h1>
        <p className="text-muted-foreground">Manage inventory and GST rates</p>
      </div>
      <ProductManager initialProducts={products} />
    </div>
  );
}
