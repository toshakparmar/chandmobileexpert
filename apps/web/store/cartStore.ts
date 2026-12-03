import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "../lib/api";
import Cookies from "js-cookie";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
  originalPrice?: number;
  slug?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  
  // Wishlist
  wishlist: string[]; // array of product IDs
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  
  // Syncing
  syncCart: () => Promise<void>;
  syncWishlist: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      
      addItem: async (newItem) => {
        const qty = newItem.quantity && newItem.quantity > 0 ? newItem.quantity : 1;
        const completeItem: CartItem = { ...newItem, quantity: qty };
        const token = Cookies.get("user_access_token");
        if (token) {
          try {
            await api.post('/cart/items', { productId: completeItem.id, quantity: qty });
          } catch {
            // Keep local state intact if backend sync is unavailable
          }
        }
        set((state) => {
          const existingItem = state.items.find((item) => item.id === completeItem.id);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === completeItem.id
                  ? { ...item, quantity: item.quantity + qty }
                  : item
              ),
            };
          }
          return { items: [...state.items, completeItem] };
        });
      },
      
      removeItem: async (id) => {
        const token = Cookies.get("user_access_token");
        if (token) {
          try {
            await api.delete(`/cart/items/${id}`);
          } catch {
            // Keep local state intact if backend sync is unavailable
          }
        }
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      
      updateQuantity: async (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        const token = Cookies.get("user_access_token");
        if (token) {
          try {
            await api.patch(`/cart/items/${id}`, { quantity });
          } catch {
            // Keep local state intact if backend sync is unavailable
          }
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        }));
      },
      
      clearCart: async () => {
        const token = Cookies.get("user_access_token");
        if (token) {
          try {
            await api.delete('/cart');
          } catch {
            // Silently ignore if backend is offline
          }
        }
        set({ items: [] });
      },
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
      
      getSubtotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },
      
      toggleWishlist: async (productId) => {
        const token = Cookies.get("user_access_token");
        const exists = get().wishlist.includes(productId);
        
        if (token) {
          try {
            if (exists) {
              await api.delete(`/wishlist/items/${productId}`);
            } else {
              await api.post('/wishlist/items', { productId });
            }
          } catch {
            // Keep local wishlist intact if backend sync is unavailable
          }
        }

        set((state) => {
          if (exists) {
            return { wishlist: state.wishlist.filter(id => id !== productId) };
          } else {
            return { wishlist: [...state.wishlist, productId] };
          }
        });
      },
      
      isInWishlist: (productId) => {
        return get().wishlist.includes(productId);
      },
      
      syncCart: async () => {
        const token = Cookies.get("user_access_token");
        if (!token) return;
        try {
          const currentLocalItems = get().items;
          const { data } = await api.get('/cart');
          
          // If server cart is empty but user has local items, push them to database
          if (data && (!data.items || data.items.length === 0) && currentLocalItems.length > 0) {
            for (const item of currentLocalItems) {
              try {
                await api.post('/cart/items', { productId: item.id, quantity: item.quantity });
              } catch (e) {}
            }
            const refreshed = await api.get('/cart');
            if (refreshed.data && refreshed.data.items) {
              const mapped = refreshed.data.items.map((i: any) => ({
                id: i.product.id,
                name: i.product.name,
                price: parseFloat(i.product.discountPrice ? i.product.discountPrice : i.product.price),
                image: i.product.image || '',
                quantity: i.quantity,
                category: i.product.categoryId
              }));
              set({ items: mapped });
              return;
            }
          }

          if (data && data.items) {
             const mappedItems = data.items.map((i: any) => ({
               id: i.product.id,
               name: i.product.name,
               price: parseFloat(i.product.discountPrice ? i.product.discountPrice : i.product.price),
               image: i.product.image || '',
               quantity: i.quantity,
               category: i.product.categoryId
             }));
             set({ items: mappedItems });
          }
        } catch {
          // Keep local cart items intact if backend sync is unavailable
        }
      },

      syncWishlist: async () => {
        const token = Cookies.get("user_access_token");
        if (!token) return;
        try {
          const { data } = await api.get('/wishlist');
          if (Array.isArray(data)) {
            set({ wishlist: data.map((w: any) => w.productId) });
          }
        } catch {
          // Silent fallback
        }
      }
    }),
    {
      name: "cart-storage", // stores cart and wishlist in local storage
    }
  )
);
