import { create } from 'zustand';

interface UIState {
  isProductModalOpen: boolean;
  editingProductId: string | null;
  isMobileMenuOpen: boolean;
  toggleProductModal: (editingId?: string) => void;
  closeProductModal: () => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  isProductModalOpen: false,
  editingProductId: null,
  isMobileMenuOpen: false,

  toggleProductModal: (editingId) =>
    set((state) => ({
      isProductModalOpen: !state.isProductModalOpen,
      editingProductId: editingId || null,
    })),

  closeProductModal: () =>
    set({
      isProductModalOpen: false,
      editingProductId: null,
    }),

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
}));
