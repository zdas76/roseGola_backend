import { TxStatus } from "../generated/prisma/enums";

export const APPROVED_TX_STATUSES = [
    TxStatus.COMPLETE,
    TxStatus.CONFIRMED,
    TxStatus.APPROVED,
];