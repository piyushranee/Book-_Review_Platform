import { catchAsyncErrors } from "../middleware/catchAsyncError.js";
import ErrorHandler from "../middleware/error.js";
import { Book } from "../models/Book.js";
import { Review } from "../models/Review.js";

import mongoose from "mongoose";
// Assuming mongoose, Review, Book, catchAsyncErrors, and ErrorHandler are defined elsewhere
// and that req.user holds the user ID.

// Corrected updateBookStats function for robustness
async function updateBookStats(bookId) {
  // Use new mongoose.Types.ObjectId(bookId) for safety and clarity
  const objectBookId = new mongoose.Types.ObjectId(bookId); 
  
  const agg = await Review.aggregate([
    // Ensure the book ID is treated as an ObjectId for the $match stage
    { $match: { book: objectBookId } }, 
    // Group by book to calculate stats
    { $group: { _id: '$book', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } }
  ]);
  
  if (agg.length) {
    // If reviews exist, update the Book
    await Book.findByIdAndUpdate(bookId, {
      // Correctly round the average rating and ensure it's a Number
      avgRating: parseFloat(agg[0].avgRating.toFixed(2)), 
      numReviews: agg[0].numReviews
    });
  } else {
    // If no reviews exist (e.g., after the last one is deleted), reset stats
    await Book.findByIdAndUpdate(bookId, { avgRating: 0, numReviews: 0 });
  }
}

// ... AddReview remains largely the same but with minor cleanup ...

/** Add review (or update if same user already reviewed) */
export const AddReview = catchAsyncErrors(async (req, res, next) => {
  const { rating, text } = req.body;
  const bookId = req.params.id; // Renamed 'Id' to 'bookId' for clarity

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating 1-5 required' });
  }

  const existing = await Review.findOne({ book: bookId, user: req.user.id }); // Assuming req.user.id holds the user's ID
  
  if (existing) {
    existing.rating = rating;
    existing.text = text;
    await existing.save();
    await updateBookStats(bookId);
    return res.json(existing);
  }
  
  const review = await Review.create({ book: bookId, user: req.user.id, rating, text }); // Assuming req.user.id holds the user's ID
  await updateBookStats(bookId);
  res.status(201).json(review);
});


// ---

/** Delete review */
export const DeleteReview = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params; // 'id' is the review ID
  
  const review = await Review.findById(id);

  if (!review) {
    return next(new ErrorHandler("OOPS! Review not found.", 404));
  }
  
  // 1. Get the bookId *before* deleting the review.
  const bookId = review.book;
  
  // 2. Correctly delete the review. Use review.deleteOne() or Review.findByIdAndDelete(id).
  // The original code used `await job.deleteOne()`, which was a typo/error.
  await review.deleteOne();
  
  // 3. Update the book statistics.
  await updateBookStats(bookId);
  
  res.status(200).json({
    success: true,
    message: "Review Deleted!",
  });
});