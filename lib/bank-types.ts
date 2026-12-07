export type BankAccount = {
  id: string; name: string; type: string; balance: number | null; currency: string;
  creditLimit?: number | null; availableCreditLimit?: number | null;
};
export type BankInvestment = {
  id: string; name: string; balance: number | null; currency: string; status: string; type?: string;
  grossBalance?: number | null; incomeTax?: number | null; financialTax?: number | null;
};
export type BankBill = {
  id: string; accountName: string; dueDate: string; amount: number | null; currency: string;
};
export type BankTransaction = {
  id: string; accountId?: string; balance?: number | null; accountName: string; accountType: string; description: string;
  date: string; amount: number | null; currency: string; category: string; status: string; type?: string;
};
export type BankSnapshot = {
  fetchedAt: string; updatedAt: string | null; status: string; month: string;
  accounts: BankAccount[]; investments: BankInvestment[];
  bills: BankBill[]; transactions: BankTransaction[]; warnings: string[];
};
