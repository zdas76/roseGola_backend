"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackingMaterialRoute = void 0;
const express_1 = __importDefault(require("express"));
const packingMaterials_controller_1 = require("./packingMaterials.controller");
const router = express_1.default.Router();
router.post("/", packingMaterials_controller_1.PackingMaterialControllers.createPackingMaterial);
router.post("/many", packingMaterials_controller_1.PackingMaterialControllers.createPackingMaterialsMany);
router.get("/", packingMaterials_controller_1.PackingMaterialControllers.getAllPackingMaterial);
router.get("/:id", packingMaterials_controller_1.PackingMaterialControllers.getPackingMaterialById);
router.put("/:id", packingMaterials_controller_1.PackingMaterialControllers.updatePackingMaterialById);
router.delete("/:id", packingMaterials_controller_1.PackingMaterialControllers.deletePackingMaterialById);
exports.PackingMaterialRoute = router;
//# sourceMappingURL=packingMaterials.route.js.map