export type BankAccount = {
  id: string; name: string; type: string; balance: number | null; currency: string;
  dueDate?: string | null;
  creditLimit?: number | null; availableCreditLimit?: number | null;
};
export type BankInvestment = {
  id: string; name: string; balance: number | null; currency: string; status: string; type?: string;
  referenceDate?: string | null;
  rate?: number | null; rateType?: string | null; fixedAnnualRate?: number | null;
  grossBalance?: number | null; incomeTax?: number | null; financialTax?: number | null;
};
export type BankBill = {
  id: string; accountName: string; dueDate: string; paidAmount?: number | null; amount: number | null; currency: string;
};
export type BankTransaction = {
  id: string; accountId?: string; balance?: number | null; accountName: string; accountType: string; description: string;
  date: string; amount: number | null; currency: string; category: string; status: string; type?: string;
  merchantName?: string | null; operationType?: string | null; billId?: string | null;
};
export type BankSnapshot = {
  historyStartMonth?: string;
  fetchedAt: string; updatedAt: string | null; status: string; month: string;
  accounts: BankAccount[]; investments: BankInvestment[];
  bills: BankBill[]; transactions: BankTransaction[]; warnings: string[];
};
