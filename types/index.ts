export interface InvoiceLineItem {
  productId: string;
  productName: string;
  hsnCode: string;
  gstRate: number;
  quantity: number;
  price: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  lineTotal: number;
}

export interface InvoiceCustomerSnapshot {
  name: string;
  mobile: string;
  gstNumber?: string;
  address?: string;
}

export interface GstBreakdown {
  rate: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
}

export interface DashboardStats {
  todaySales: number;
  monthlySales: number;
  totalCustomers: number;
  totalProducts: number;
  totalBills: number;
}

export interface BillingCartItem {
  productId: string;
  productName: string;
  hsnCode: string;
  gstRate: number;
  price: number;
  quantity: number;
  stock: number;
}
