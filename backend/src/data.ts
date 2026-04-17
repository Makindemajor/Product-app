export interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

export let products: Product[] = [];