import express from "express";
import dbConnection  from "./database/DbConnection.js";
import authRouter from "./routes/authRoutes.js";
import bookRouter from "./routes/bookRoutes.js";
import cookieParser from "cookie-parser";
import {config} from "dotenv"
import cors from "cors";
import { errorMiddleware } from "./middleware/error.js";
const app = express();

config({ path: "./config/config.env" });



const PORT = process.env.PORT || 5000;
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: [process.env.FRONTEND_URL],
    method: ["GET", "POST", "DELETE", "PUT"],
    credentials: true,
  })
);
app.get('/', (req,res) => {res.send('Server is live!')});


app.listen(PORT,()=>{
   console.log("connected to backend");
    console.log(`Server listening at http://localhost:${PORT}`);

})
app.use("/api/v1/auth",authRouter );
app.use("/api/v1/book", bookRouter);
dbConnection();

app.use(errorMiddleware);
export default app;