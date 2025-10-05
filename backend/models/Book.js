// models/Book.js
import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
},
  author: { 
    type: String, 
    required: true, 
    trim: true 
},
  description: { 
    type: String, 
    default: '' 
},
  publishedYear:{ type:Number 
 },

  postedBy: { 
     type: mongoose.Schema.ObjectId,
     ref:"User",
    required: true,
},
  avgRating: { 
    type: Number, 
    default: 0 
},
  numReviews: { 
    type: Number, 
    default: 0 
}
}, { timestamps: true });

export const Book = mongoose.model("Book", bookSchema);