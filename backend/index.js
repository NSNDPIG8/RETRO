import UserRouter from './src/routes/UserRoutes.js'; 
import ProductRouter from './src/routes/ProductRoutes.js';
import OrderRouter from './src/routes/OrderRoutes.js'; 

const routes = (app) => {
  // Gắn các đường dẫn API tương ứng với các Controller
  app.use("/api/user", UserRouter);
  app.use("/api/product", ProductRouter);
  app.use("/api/order", OrderRouter);

  // Route mặc định kiểm tra tình trạng server
  app.get("/", (req, res) => {
    res.send("Backend Vintro is running smoothly!");
  });
};

export default routes;