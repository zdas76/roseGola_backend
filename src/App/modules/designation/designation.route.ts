import express from "express";
import { DesignationController } from "./designation.controller";

const router = express.Router();

router.post("/", DesignationController.createDesignation);
router.get("/", DesignationController.getAllDesignations);
router.get("/:id", DesignationController.getDesignationById);
router.put("/:id", DesignationController.updateDesignationById);
router.delete("/:id", DesignationController.deleteDesignationById);

export const DesignationRoute = router;
