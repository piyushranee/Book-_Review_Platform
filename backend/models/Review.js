// models/Review.js
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.ObjectId, 
    ref: 'User', 
    required: true 
},
  book: { 
    type: mongoose.Schema.ObjectId, 
    ref: 'Book',
    required: true 
},
  rating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
},
  text: { 
    type: String 
},
}, { timestamps: true });

export const Review = mongoose.model("Review", reviewSchema);