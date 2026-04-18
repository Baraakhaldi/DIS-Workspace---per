import { Router, type IRouter } from "express";
import healthRouter from "./health";
import newsRouter from "./news";
import initiativesRouter from "./initiatives";
import usersRouter from "./users";
import adminAuthRouter from "./adminAuth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(newsRouter);
router.use(initiativesRouter);
router.use(usersRouter);
router.use(adminAuthRouter);

export default router;
