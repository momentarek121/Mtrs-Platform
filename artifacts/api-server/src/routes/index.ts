import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import coursesRouter from "./courses";
import productsRouter from "./products";
import enrollmentsRouter from "./enrollments";
import ordersRouter from "./orders";
import statsRouter from "./stats";
import authRouter from "./auth";
import customersRouter from "./customers";
import adminUsersRouter from "./admin-users";
import siteSettingsRouter from "./site-settings";
import uploadRouter from "./upload";
import whatsappRouter from "./whatsapp";
import gymRouter from "./gym";
import userAuthRouter from "./user-auth";
import customOrdersRouter from "./custom-orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(coursesRouter);
router.use(productsRouter);
router.use(enrollmentsRouter);
router.use(ordersRouter);
router.use(statsRouter);
router.use(customersRouter);
router.use(adminUsersRouter);
router.use(siteSettingsRouter);
router.use(uploadRouter);
router.use(whatsappRouter);
router.use(gymRouter);
router.use(userAuthRouter);
router.use(customOrdersRouter);

export default router;
