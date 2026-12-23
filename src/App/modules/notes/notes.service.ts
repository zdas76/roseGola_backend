import { StatusCodes } from "http-status-codes";
import prisma from "../../../shared/prisma";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import { IPaginationOptions } from "../../interfaces/pagination";
import AppError from "../../errors/AppError";
import { CreateNotePayload, UpdateNotePayload } from "./notes.interface";
import { noteStatus, notesInclude } from "./notes.const";
import { NoteStatus, Status, UserRole } from "../../../generated/prisma/enums";

const parsePositiveId = (value: number | string, fieldName: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, `Invalid ${fieldName}`);
  }
  return id;
};

const validateRelations = async (
  purchaseOrderInfoId: number,
  userId: string,
) => {
  const [purchaseOrder, user] = await Promise.all([
    prisma.purchaseOrderInfo.findUnique({
      where: { id: purchaseOrderInfoId },
    }),
    prisma.user.findUnique({
      where: { id: userId },
    }),
  ]);

  if (!purchaseOrder) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Purchase order not found");
  }
  if (!user) {
    throw new AppError(StatusCodes.BAD_REQUEST, "User not found");
  }
};


const createNote = async (payload: CreateNotePayload) => {
  const purchaseOrderInfoId = parsePositiveId(
    payload.purchaseOrderInfoId,
    "purchaseOrderInfoId",
  );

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

  await validateRelations(purchaseOrderInfoId, payload.userId);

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
        purchaseOrderInfoId,
        referenceNo: payload.referenceNo.trim(),
        userId: payload.userId,
        note: payload.note.trim(),
        noteTime,
        status: payload.status ?? noteStatus.PENDING,
        createdAt: now,
        updatedAt: now,
      },
      include: notesInclude,
    });
    const notes = await tx.notes.findMany({
      where: {
        referenceNo: payload.referenceNo.trim(),
      },
      include: {
        user: {
          select: {
            role: true,
            id: true,
          },
        },
      },
    });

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

    if (admin1Approved && admin2Approved) {
      await tx.purchaseOrderInfo.update({
        where: {
          id: purchaseOrderInfoId,
        },
        data: {
          status: Status.ACTIVE,
        },
      });
    }
    return createdNote;
  });
};


const getAllNotes = async (
  filters: Record<string, unknown>,
  pagination: IPaginationOptions,
) => {
  const { page, limit, skip } = paginationHelper.Pagination(pagination);
  const { searchTerm, purchaseOrderInfoId, userId, status } = filters;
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
  await getNoteById(noteId);

  if (
    payload.purchaseOrderInfoId !== undefined &&
    (!Number.isInteger(payload.purchaseOrderInfoId) ||
      payload.purchaseOrderInfoId <= 0)
  ) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid purchaseOrderInfoId");
  }
  if (payload.referenceNo !== undefined && !payload.referenceNo.trim()) {
    throw new AppError(StatusCodes.BAD_REQUEST, "referenceNo cannot be empty");
  }
  if (payload.note !== undefined && !payload.note.trim()) {
    throw new AppError(StatusCodes.BAD_REQUEST, "note cannot be empty");
  }

  if (payload.purchaseOrderInfoId !== undefined || payload.userId !== undefined) {
    const existing = await prisma.notes.findUnique({
      where: { id: noteId },
      select: { purchaseOrderInfoId: true, userId: true },
    });
    await validateRelations(
      payload.purchaseOrderInfoId! ?? existing!.purchaseOrderInfoId,
      payload.userId ?? existing!.userId,
    );
  }

  let noteTime: Date | undefined;
  if (payload.noteTime !== undefined) {
    noteTime = new Date(payload.noteTime);
    if (Number.isNaN(noteTime.getTime())) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Invalid noteTime");
    }
  }

  return prisma.notes.update({
    where: { id: noteId },
    data: {
      ...(payload.purchaseOrderInfoId !== undefined && {
        purchaseOrderInfoId: payload.purchaseOrderInfoId,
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
