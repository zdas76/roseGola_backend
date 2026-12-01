import { productioniteminfo_status } from "../../../generated/prisma/enums";

export interface Production {
  productInventoryId?: number;
  status?: productioniteminfo_status;
  date: string;
  productinfo: {
    id?: number;
    productId: number;
    quantityAdd?: number;
    unitPrice?: number;
    integratedUnitPrice?: number
  };
  rawMaterials?: {
    rawId: number;
    quantity: number;
    unitPrice: number;
  }[];
  productionExpenses?: {
    proExpencesItemId: number;
    unitRate: number;
    expDuration: number;
    amount: number;
  }[];
  packingMaterials?: {
    packingMaterialId: number;
    unitPrice: number;
    qty: number;
    perUnitQty: number;
    perUnitCost: number;
  }[];
  products?: {
    productId: number;
    quantityAdd?: number;
    quantityLess?: number;
    unitPrice: number;
    productInventoryId?: number;
  }[];
}
