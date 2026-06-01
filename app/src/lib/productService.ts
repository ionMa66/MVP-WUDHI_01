// Temporary shim: re-export from the actual service implementation
// This allows: import { productService } from '@/lib/productService'
export { productService, createProduct, getProducts, getProduct, updateProduct, deleteProduct, getProductsByStore, getProductsByOwner } from '@/services/product.service';
