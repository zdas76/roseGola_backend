import type { NoteStatus } from "../../../generated/prisma/enums";

export interface CreateNotePayload {
  purchaseOrderInfoId?: number;
  transactionInfoId?: number;
  referenceNo: string;
  userId: string;
  note: string;
  noteTime?: string | Date;
  status?: NoteStatus;
}

export interface UpdateNotePayload {
  purchaseOrderInfoId?: number;
  transactionInfoId?: number;
  referenceNo?: string;
  userId?: string;
  note?: string;
  noteTime?: string | Date;
  status?: NoteStatus;
}
