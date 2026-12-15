
export interface Product {
  id: number;
  name: string;
  description: string | null;
  sku: string;
  unitPrice: number;
  quantityInStock: number;
  minimumStockLevel: number;
  categoryId: number;
  categoryName: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface ProductRequest {
  name: string;
  description: string | null;
  sku: string;
  unitPrice: number;
  quantityInStock: number;
  minimumStockLevel: number;
  categoryId: number;
  imageUrl: string | null;
}

export interface ProductImageUploadResponse {
  imageUrl: string;
  message: string;
}
