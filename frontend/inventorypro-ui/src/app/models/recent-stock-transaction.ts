export interface RecentStockTransaction {
  id: number;
  productName: string;
  transactionType: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  createdAt: string;
}
