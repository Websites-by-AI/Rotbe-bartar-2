import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import publicRouter from "./public";
import adminRouter from "./admin";
import referrerRouter from "./referrer";
import studioRouter from "./studio";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(publicRouter);
router.use(adminRouter);
router.use(referrerRouter);
router.use(studioRouter);

export default router;
