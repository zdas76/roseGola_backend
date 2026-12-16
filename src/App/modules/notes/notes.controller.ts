import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { NotesService } from "./notes.service";
import { notesFilterFields, notesPaginationFields } from "./notes.const";

const createNote = catchAsync(async (req: Request, res: Response) => {
  const result = await NotesService.createNote(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Note created successfully",
    data: result,
  });
});

const getAllNotes = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, notesFilterFields);
  const pagination = pick(req.query, notesPaginationFields);
  const result = await NotesService.getAllNotes(filters, pagination);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Notes retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getNoteById = catchAsync(async (req: Request, res: Response) => {
  const result = await NotesService.getNoteById(Number(req.params.id));
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Note retrieved successfully",
    data: result,
  });
});

const updateNoteById = catchAsync(async (req: Request, res: Response) => {
  const result = await NotesService.updateNoteById(
    Number(req.params.id),
    req.body,
  );
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Note updated successfully",
    data: result,
  });
});

const deleteNoteById = catchAsync(async (req: Request, res: Response) => {
  const result = await NotesService.deleteNoteById(Number(req.params.id));
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Note deleted successfully",
    data: result,
  });
});

export const NotesController = {
  createNote,
  getAllNotes,
  getNoteById,
  updateNoteById,
  deleteNoteById,
};