export interface Empresa {
  id: string;
  name: string;
  cnpj: string;
  logo?: string;
  website?: string;
  phone0800?: string;
  socialMedia?: { instagram?: string; facebook?: string; linkedin?: string };
  quemSomos: string;
  address: string;
  slogan?: string;
}

export interface Lead {
  id: string;
  cnpj: string;
  razaoSocial: string;
  contactPerson: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  address: string;
  status: "novo" | "em_contato" | "negociando" | "fechado" | "perdido";
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: string;
  isActive: boolean;
}

export type ProductCategory =
  | "link_dedicado"
  | "telefonia_nuvem"
  | "softphone"
  | "0800"
  | "microsoft_365"
  | "notebook"
  | "sd_wan";

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  speed?: string;
  price: number;
  features: string[];
}

export interface Proposal {
  id: string;
  leadId: string;
  userId: string;
  products: string[];
  motivoContato: string;
  status: "rascunho" | "enviada" | "aceita" | "recusada";
  date: string;
  location: string;
}
