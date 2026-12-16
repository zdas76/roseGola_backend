import { Prisma } from "../../../generated/prisma/client";
import { NoteStatus } from "../../../generated/prisma/enums";

export const notesInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  purchaseOrderInfo: {
    select: {
      id: true,
      orderNo: true,
      status: true,
      party: true,
    },
  },
} satisfies Prisma.NotesInclude;

export const noteStatus = NoteStatus;

export const notesFilterFields = [
  "searchTerm",
  "purchaseOrderInfoId",
  "userId",
  "status",
];

export const notesPaginationFields = ["page", "limit", "sortBy", "sortOrder"];
