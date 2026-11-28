import express, { Express, Request, Response, NextFunction } from "express";
import createError from "http-errors";
// import studentsRouter from "./routes/v1/students.route";
// import studentsRouterV2 from "./routes/v2/students.route";
import categoriesRouter from "./routes/v1/categories.route";
import staffsRouter from "./routes/v1/staffs.route";
import brandsRouter from "./routes/v1/brands.route";
import productsRouter from "./routes/v1/products.route";
import authRouter from "./routes/v1/auth.route";
import uploadRouter from "./routes/v1/upload.route";

import { faker } from '@faker-js/faker';
import { appMiddlewareExample } from "./middlewares/app.middleware";
import cors from "cors";
import path from "path";

const app: Express = express();


//Parse JSON và URL-encoded data từ request body
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
//cấu hình static file serving cho thư mục public
app.use(express.static(path.join(__dirname, '../public')));

//cors
app.use(cors())

// Middleware ví dụ
//Chạy khi có request đến server, trước khi đi vào các route handler
app.use(appMiddlewareExample);


//route bắt đầu từ đây
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "Express + TypeScript Server" });
});

app.get("/test", (req: Request, res: Response) => {

  const randomName = faker.person.fullName(); // Rowan Nikolaus
  const productNameRandom = faker.commerce.productName(); // Ergonomic Cotton Keyboard
  res.status(200).json({
    name: randomName,
    productName: productNameRandom,
    message: "Test route is working!"
  });
});


/* ==== THÊM CÁC ROUTE HERE ==== */
// app.use('/api/v1/students', studentsRouter);
// app.use('/api/v2/students', studentsRouterV2);
app.use('/api/v1/categories', categoriesRouter);
app.use('/api/v1/staffs', staffsRouter);
app.use('/api/v1/brands', brandsRouter);
app.use('/api/v1/products', productsRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/upload', uploadRouter);


app.use((req: Request, res: Response, next) => {
  next(createError(404, 'Not Found'));
});
// Middleware xử lý lỗi
app.use((err: any, req: Request, res: Response, next: NextFunction) => {

  //debug lỗi trên môi truờng development
  if(process.env.NODE_ENV === 'development') {
    console.error('err.stack: ', err.stack);
  }

  // 1. Ưu tiên lấy status/statusCode truyền vào
  let statusCode = err.status || err.statusCode;

  // 2. Nếu là lỗi do chính Multer bắt (ví dụ: Vượt quá 2MB - LIMIT_FILE_SIZE)
  // if (err instanceof multer.MulterError) {
  //   statusCode = 400;
  // }

  // 3. Fallback về 500 nếu không xác định được status
  statusCode = statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message,
    statusCode: statusCode,
  });
 
});
export default app;