// Temporary shim: re-export from the actual service implementation
// This allows: import { storeService } from '@/lib/storeService'
export { storeService, createStore, getUserStore, getStore, getStoreById, updateStore, deleteStore, getAllStores } from '@/services/seller.service';
