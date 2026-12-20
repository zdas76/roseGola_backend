import express from "express";
import { NotesController } from "./notes.controller";

const router = express.Router();

router.post("/", NotesController.createNote);

router.get("/", NotesController.getAllNotes);

router.get("/:id", NotesController.getNoteById);

router.patch("/:id", NotesController.updateNoteById);

router.delete("/:id", NotesController.deleteNoteById);

export const NotesRoute = router;
