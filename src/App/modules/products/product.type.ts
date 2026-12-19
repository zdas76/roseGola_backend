import { Status } from "../../../generated/prisma/enums";

export type TcreateProduct = {
  id: number;
  name: string;
  description: string;
  subCategoryId: number;
  unitId: number;
  minPrice?: number | null;
  color?: string | null;
  size?: number;
  isDeleted: boolean;
  status: Status;
  alertQuantity?: number | null;
  minimumSalePrice: number | null;
  initialStock: {
    quantity: number;
    unitPrice: number;
    amount: number;
    date: Date;
  };
  createdAt: Date;
  updateAt: Date;
};
