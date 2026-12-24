import express from "express"
import { getLayers } from "../controllers/layerController.js"

const router = express.Router()
router.get("/", getLayers)

export default router