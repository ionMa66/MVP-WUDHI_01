// Temporary shim: re-export from the actual service implementation
// This allows: import { storageService } from '@/lib/storageService'
export { storageService, uploadProductImage, deleteProductImage, getProductImageUrl } from '@/services/storage.service';
