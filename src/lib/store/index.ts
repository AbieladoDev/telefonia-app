import { create } from "zustand";
import { Empresa, Lead, User, Product, Proposal } from "@/lib/types";
import {
  mockEmpresa,
  mockLeads,
  mockUsers,
  mockProducts,
  mockProposals,
} from "@/lib/mock-data";

interface AuthSlice {
  isAuthenticated: boolean;
  currentUser: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

interface EmpresaSlice {
  empresa: Empresa;
  updateEmpresa: (data: Partial<Empresa>) => void;
}

interface LeadsSlice {
  leads: Lead[];
  addLead: (lead: Lead) => void;
  updateLead: (id: string, data: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
}

interface UsersSlice {
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
}

interface ProductsSlice {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
}

interface ProposalsSlice {
  proposals: Proposal[];
  addProposal: (proposal: Proposal) => void;
  updateProposal: (id: string, data: Partial<Proposal>) => void;
  deleteProposal: (id: string) => void;
}

type Store = AuthSlice &
  EmpresaSlice &
  LeadsSlice &
  UsersSlice &
  ProductsSlice &
  ProposalsSlice;

export const useStore = create<Store>((set, get) => ({
  // Auth
  isAuthenticated: false,
  currentUser: null,
  login: (email: string, password: string) => {
    const user = get().users.find(
      (u) => u.email === email && u.password === password && u.isActive
    );
    if (user) {
      set({ isAuthenticated: true, currentUser: user });
      return true;
    }
    return false;
  },
  logout: () => set({ isAuthenticated: false, currentUser: null }),

  // Empresa (single)
  empresa: mockEmpresa,
  updateEmpresa: (data) =>
    set((s) => ({ empresa: { ...s.empresa, ...data } })),

  // Leads
  leads: mockLeads,
  addLead: (lead) => set((s) => ({ leads: [...s.leads, lead] })),
  updateLead: (id, data) =>
    set((s) => ({
      leads: s.leads.map((l) => (l.id === id ? { ...l, ...data } : l)),
    })),
  deleteLead: (id) =>
    set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })),

  // Users
  users: mockUsers,
  addUser: (user) => set((s) => ({ users: [...s.users, user] })),
  updateUser: (id, data) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, ...data } : u)),
    })),
  deleteUser: (id) =>
    set((s) => ({ users: s.users.filter((u) => u.id !== id) })),

  // Products
  products: mockProducts,
  addProduct: (product) =>
    set((s) => ({ products: [...s.products, product] })),
  updateProduct: (id, data) =>
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),
  deleteProduct: (id) =>
    set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

  // Proposals
  proposals: mockProposals,
  addProposal: (proposal) =>
    set((s) => ({ proposals: [...s.proposals, proposal] })),
  updateProposal: (id, data) =>
    set((s) => ({
      proposals: s.proposals.map((p) =>
        p.id === id ? { ...p, ...data } : p
      ),
    })),
  deleteProposal: (id) =>
    set((s) => ({ proposals: s.proposals.filter((p) => p.id !== id) })),
}));
