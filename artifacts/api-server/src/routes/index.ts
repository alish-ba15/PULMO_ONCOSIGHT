import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import predictRouter from "./predict";
import historyRouter from "./history";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(predictRouter);
router.use(historyRouter);

export default router;
