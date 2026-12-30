import { StatusCodes } from "http-status-codes";
import prisma from "../../../shared/prisma";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import { IPaginationOptions } from "../../interfaces/pagination";
import AppError from "../../errors/AppError";
import { CreateNotePayload, UpdateNotePayload } from "./notes.interface";
import { noteStatus, notesInclude } from "./notes.const";
import { NoteStatus, Status, TxStatus, UserRole } from "../../../generated/prisma/enums";

const parsePositiveId = (value: number | string, fieldName: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, `Invalid ${fieldName}`);
  }
  return id;
};

const validateRelations = async (
  purchaseOrderInfoId: number | null | undefined,
  transactionInfoId: number | null | undefined,
  userId: string,
) => {
  if (!purchaseOrderInfoId && !transactionInfoId) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "Either purchaseOrderInfoId or transactionInfoId is required",
    );
  }

  const [purchaseOrder, transactionInfo, user] = await Promise.all([
    purchaseOrderInfoId
      ? prisma.purchaseOrderInfo.findUnique({
        where: { id: purchaseOrderInfoId },
      })
      : Promise.resolve(null),
    transactionInfoId
      ? prisma.transactionInfo.findUnique({
        where: { id: transactionInfoId },
      })
      : Promise.resolve(null),
    prisma.user.findUnique({
      where: { id: userId },
    }),
  ]);

  if (purchaseOrderInfoId && !purchaseOrder) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Purchase order not found");
  }
  if (transactionInfoId && !transactionInfo) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Transaction voucher not found");
  }
  if (!user) {
    throw new AppError(StatusCodes.BAD_REQUEST, "User not found");
  }
};

const evaluateDualApprovalNotes = (
  notes: { status: NoteStatus; user: { role: UserRole } }[],
) => {
  const hasRejection = notes.some(
    (item) =>
      (item.user.role === UserRole.ADMIN1 ||
        item.user.role === UserRole.ADMIN2) &&
      item.status === NoteStatus.REJECTED,
  );

  const admin1Approved = notes.some(
    (item) =>
      item.user.role === UserRole.ADMIN1 &&
      item.status === NoteStatus.APPROVED,
  );

  const admin2Approved = notes.some(
    (item) =>
      item.user.role === UserRole.ADMIN2 &&
      item.status === NoteStatus.APPROVED,
  );

  return {
    hasRejection,
    bothApproved: admin1Approved && admin2Approved,
  };
};

const syncDualApprovalStatus = async (
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  params: {
    purchaseOrderInfoId?: number | null;
    transactionInfoId?: number | null;
    referenceNo: string;
  },
) => {
  const { purchaseOrderInfoId, transactionInfoId } = params;

  if (purchaseOrderInfoId) {
    const purchaseOrderInfo = await tx.purchaseOrderInfo.findUnique({
      where: { id: purchaseOrderInfoId },
      select: { status: true },
    });

    // Once REJECTED, it is final and cannot revert
    if (purchaseOrderInfo?.status !== Status.REJECTED) {
      const notes = await tx.notes.findMany({
        where: { purchaseOrderInfoId },
        include: {
          user: {
            select: { role: true, id: true },
          },
        },
      });

      const { hasRejection, bothApproved } = evaluateDualApprovalNotes(notes);

      if (hasRejection) {
        await tx.purchaseOrderInfo.update({
          where: { id: purchaseOrderInfoId },
          data: { status: Status.REJECTED },
        });
      } else if (bothApproved) {
        await tx.purchaseOrderInfo.update({
          where: { id: purchaseOrderInfoId },
          data: { status: Status.APPROVED },
        });
      }
    }
  }

  if (transactionInfoId) {
    const transactionInfo = await tx.transactionInfo.findUnique({
      where: { id: transactionInfoId },
      select: { status: true },
    });

    // Once REJECTED, it is final and cannot revert
    if (transactionInfo?.status !== TxStatus.REJECTED) {
      const notes = await tx.notes.findMany({
        where: { transactionInfoId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        include: {
          user: {
            select: { role: true, id: true },
          },
        },
      });

      const { hasRejection, bothApproved } = evaluateDualApprovalNotes(notes);

      if (hasRejection) {
        await tx.transactionInfo.update({
          where: { id: transactionInfoId },
          data: { status: TxStatus.REJECTED },
        });
      } else if (bothApproved) {
        await tx.transactionInfo.update({
          where: { id: transactionInfoId },
          data: { status: TxStatus.APPROVED },
        });
      }
    }
  }
};


const createNote = async (payload: CreateNotePayload) => {
  const purchaseOrderInfoId =
    payload.purchaseOrderInfoId !== undefined
      ? parsePositiveId(payload.purchaseOrderInfoId, "purchaseOrderInfoId")
      : undefined;

  const transactionInfoId =
    payload.transactionInfoId !== undefined
      ? parsePositiveId(payload.transactionInfoId, "transactionInfoId")
      : undefined;

  if (!payload.referenceNo?.trim()) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "referenceNo is required",
    );
  }

  if (!payload.userId?.trim()) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "userId is required",
    );
  }

  if (!payload.note?.trim()) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "note is required",
    );
  }

  await validateRelations(purchaseOrderInfoId, transactionInfoId, payload.userId);

  const now = new Date();

  const noteTime = payload.noteTime
    ? new Date(payload.noteTime)
    : now;

  if (Number.isNaN(noteTime.getTime())) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "Invalid noteTime",
    );
  }

  return await prisma.$transaction(async (tx) => {
    const createdNote = await tx.notes.create({
      data: {
        purchaseOrderInfoId: purchaseOrderInfoId ?? null,
        transactionInfoId: transactionInfoId ?? null,
        referenceNo: payload.referenceNo.trim(),
        userId: payload.userId,
        note: payload.note.trim(),
        noteTime,
        status: payload.status,
        createdAt: now,
        updatedAt: now,
      },
      include: notesInclude,
    });

    await syncDualApprovalStatus(tx, {
      purchaseOrderInfoId: createdNote.purchaseOrderInfoId,
      transactionInfoId: createdNote.transactionInfoId,
      referenceNo: createdNote.referenceNo,
    });

    return createdNote;
  });
};


const getAllNotes = async (
  filters: Record<string, unknown>,
  pagination: IPaginationOptions,
) => {
  const { page, limit, skip } = paginationHelper.Pagination(pagination);
  const { searchTerm, purchaseOrderInfoId, transactionInfoId, userId, status } = filters;
  const andConditions: any[] = [];

  if (typeof searchTerm === "string" && searchTerm.trim()) {
    andConditions.push({
      OR: [
        { referenceNo: { contains: searchTerm } },
        { note: { contains: searchTerm } },
      ],
    });
  }
  if (purchaseOrderInfoId) {
    andConditions.push({
      purchaseOrderInfoId: parsePositiveId(
        Number(purchaseOrderInfoId),
        "purchaseOrderInfoId",
      ),
    });
  }
  if (transactionInfoId) {
    andConditions.push({
      transactionInfoId: parsePositiveId(
        Number(transactionInfoId),
        "transactionInfoId",
      ),
    });
  }
  if (typeof userId === "string" && userId) {
    andConditions.push({ userId });
  }
  if (typeof status === "string" && status) {
    andConditions.push({ status });
  }

  const where = andConditions.length ? { AND: andConditions } : {};
  const [data, total] = await Promise.all([
    prisma.notes.findMany({
      where,
      skip,
      take: limit,
      orderBy: pagination.sortBy
        ? { [pagination.sortBy]: pagination.sortOrder ?? "desc" }
        : { createdAt: "desc" },
      include: notesInclude,
    }),
    prisma.notes.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

const getNoteById = async (id: number) => {
  const note = await prisma.notes.findUnique({
    where: { id: parsePositiveId(id, "note id") },
    include: notesInclude,
  });
  if (!note) {
    throw new AppError(StatusCodes.NOT_FOUND, "Note not found");
  }
  return note;
};

const updateNoteById = async (id: number, payload: UpdateNotePayload) => {
  const noteId = parsePositiveId(id, "note id");
  const existingNote = await getNoteById(noteId);

  if (
    payload.purchaseOrderInfoId !== undefined &&
    (!Number.isInteger(payload.purchaseOrderInfoId) ||
      payload.purchaseOrderInfoId <= 0)
  ) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid purchaseOrderInfoId");
  }
  if (
    payload.transactionInfoId !== undefined &&
    (!Number.isInteger(payload.transactionInfoId) ||
      payload.transactionInfoId <= 0)
  ) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid transactionInfoId");
  }
  if (payload.referenceNo !== undefined && !payload.referenceNo.trim()) {
    throw new AppError(StatusCodes.BAD_REQUEST, "referenceNo cannot be empty");
  }
  if (payload.note !== undefined && !payload.note.trim()) {
    throw new AppError(StatusCodes.BAD_REQUEST, "note cannot be empty");
  }

  if (
    payload.purchaseOrderInfoId !== undefined ||
    payload.transactionInfoId !== undefined ||
    payload.userId !== undefined
  ) {
    await validateRelations(
      payload.purchaseOrderInfoId ?? existingNote.purchaseOrderInfoId,
      payload.transactionInfoId ?? existingNote.transactionInfoId,
      payload.userId ?? existingNote.userId,
    );
  }

  let noteTime: Date | undefined;
  if (payload.noteTime !== undefined) {
    noteTime = new Date(payload.noteTime);
    if (Number.isNaN(noteTime.getTime())) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Invalid noteTime");
    }
  }

  return prisma.$transaction(async (tx) => {
    const updatedNote = await tx.notes.update({
      where: { id: noteId },
      data: {
        ...(payload.purchaseOrderInfoId !== undefined && {
          purchaseOrderInfoId: payload.purchaseOrderInfoId,
        }),
        ...(payload.transactionInfoId !== undefined && {
          transactionInfoId: payload.transactionInfoId,
        }),
        ...(payload.referenceNo !== undefined && {
          referenceNo: payload.referenceNo.trim(),
        }),
        ...(payload.userId !== undefined && { userId: payload.userId }),
        ...(payload.note !== undefined && { note: payload.note.trim() }),
        ...(noteTime !== undefined && { noteTime }),
        ...(payload.status !== undefined && { status: payload.status }),
        updatedAt: new Date(),
      },
      include: notesInclude,
    });

    await syncDualApprovalStatus(tx, {
      purchaseOrderInfoId: updatedNote.purchaseOrderInfoId,
      transactionInfoId: updatedNote.transactionInfoId,
      referenceNo: updatedNote.referenceNo,
    });

    return updatedNote;
  });
};

const deleteNoteById = async (id: number) => {
  const noteId = parsePositiveId(id, "note id");
  await getNoteById(noteId);
  return prisma.notes.delete({
    where: { id: noteId },
  });
};

export const NotesService = {
  createNote,
  getAllNotes,
  getNoteById,
  updateNoteById,
  deleteNoteById,
};
