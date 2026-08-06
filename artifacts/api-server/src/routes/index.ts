import { Router, type IRouter } from "express";
import healthRouter from "./health";
import newsRouter from "./news";
import initiativesRouter from "./initiatives";
import usersRouter from "./users";
import adminAuthRouter from "./adminAuth";
import evaluationsRouter from "./evaluations";
import storageRouter from "./storage";
import initiativeDashboardRouter from "./initiative-dashboard";
import draftsRouter from "./drafts";
import adminDatabasesRouter from "./admin-databases";
import chatRouter from "./chat";
import libraryRouter from "./library";

const router: IRouter = Router();

router.use(healthRouter);
router.use(newsRouter);
router.use(initiativesRouter);
router.use(usersRouter);
router.use(adminAuthRouter);
router.use(evaluationsRouter);
router.use(storageRouter);
router.use(initiativeDashboardRouter);
router.use(draftsRouter);
router.use(adminDatabasesRouter);
router.use(chatRouter);
router.use(libraryRouter);

export default router;
