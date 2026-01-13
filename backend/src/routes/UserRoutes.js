
import express from "express";
import UserController from "../controllers/UserController.js";
import {
    authAdminMiddleWare,
    authUserMiddleWare
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/sign-up", UserController.createUser);
router.post("/sign-in", UserController.loginUser);
router.post("/log-out", UserController.logoutUser);
router.post("/refresh-token", UserController.refreshToken);

router.put("/update-user/:id", authUserMiddleWare, UserController.updateUser);
router.get("/get-details/:id", authUserMiddleWare, UserController.detailsUser);

router.delete("/delete-user/:id", authAdminMiddleWare, UserController.deleteUser);
router.get("/get-all-user", authAdminMiddleWare, UserController.getAllUser);

export default router;
