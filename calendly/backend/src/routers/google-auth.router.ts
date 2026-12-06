import { Router } from "express";
import { handleCallback, oauthurl } from "../controllers/google-auth.controller.js";
export const googleRouter: Router = Router();
import { requireUserId } from "../middlewares/require.user.id.js";

googleRouter.get("/", handleCallback);
googleRouter.use(requireUserId);
googleRouter.get("/oauthurl", oauthurl);
