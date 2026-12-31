export type ProductEditForm = Pick<Product, "status">;
export type ProductEditItem = ProductEditForm & Pick<Product, "id">;
