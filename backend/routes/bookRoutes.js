import express from "express";
const router = express.Router();
import {createBook,Updatebook,readbook,readbooks,deletebook} from "../controllers/bookController.js";
import {AddReview,DeleteReview} from "../controllers/reviewController.js";
import { isAuthenticated } from "../middleware/auth.js";


router.post("/createbook",  isAuthenticated,createBook);
router.post("/addreview/:id",isAuthenticated, AddReview);
router.get("/readbook/:id", isAuthenticated, readbook);
router.get("/readbooks", isAuthenticated, readbooks);
router.delete("/deletebook/:id",isAuthenticated, deletebook);
router.delete("/deletereview/:id",isAuthenticated, DeleteReview);
router.put("/updatebook/:id",isAuthenticated, Updatebook);

export default router;