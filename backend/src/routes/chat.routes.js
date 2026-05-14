import {Router} from  "express";
import {chatWithAI} from "../controllers/chat.controller.js"

const router = Router();

router.route("/").post(chatWithAI);

export default router;