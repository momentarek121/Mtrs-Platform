import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import coursesRouter from "./courses";
import productsRouter from "./products";
import enrollmentsRouter from "./enrollments";
import ordersRouter from "./orders";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(coursesRouter);
router.use(productsRouter);
router.use(enrollmentsRouter);
router.use(ordersRouter);
router.use(statsRouter);

export default router;
