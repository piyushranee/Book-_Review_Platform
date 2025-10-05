import { catchAsyncErrors } from "../middleware/catchAsyncError.js";
import ErrorHandler from "../middleware/error.js";
import { Book } from "../models/Book.js";
import { Review } from "../models/Review.js";


async function updateBookStats(bookId) {
  const agg = await Review.aggregate([
    { $match: { book: mongoose.Types.ObjectId(bookId) }},
    { $group: { _id: '$book', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } }
  ]);
  if (agg.length) {
    await Book.findByIdAndUpdate(bookId, {
      avgRating: Number(agg[0].avgRating.toFixed(2)),
      numReviews: agg[0].numReviews
    });
  } else {
    await Book.findByIdAndUpdate(bookId, { avgRating: 0, numReviews: 0 });
  }
}

/** Create book */
export const createBook = catchAsyncErrors(async (req, res, next) => {
    const { title, author, description, publishedYear } = req.body;
    if (!title || !author || !description || !publishedYear) {
    return next(new ErrorHandler("Please fill full form !"));
  } const postedBy= req.user._id;
    const book = await Book.create({ title, author, description, publishedYear, postedBy });
    res.status(201).json(book);
});

/** Read books with pagination (5 per page) */
export const readbooks = catchAsyncErrors(async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = 5;
    const skip = (page - 1) * limit;
    const total = await Book.countDocuments();
    const books = await Book.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
    res.json({ books, page, totalPages: Math.ceil(total / limit), total });
  } catch (err) { next(err) }
});

/** Read single book with reviews */
export const readbook = catchAsyncErrors(async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).lean();
    if (!book) return  next(new ErrorHandler('Book not found',404)) 
    const reviews = await Review.find({ book: book._id }).populate('user', 'name').sort({ createdAt: -1 });
    res.json({ book, reviews });
  } catch (err) { next(err) }
});

/** Update book */
export const Updatebook = catchAsyncErrors(async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return next(new ErrorHandler('Book not found',404)) 
    // only creator can edit (optional)
    if (book.createdBy && !book.createdBy.equals(req._id)) {
      return next(new ErrorHandler('Not Allowed',403)) 
    }
    Object.assign(book, req.body);
    await book.save();
    res.json(book);
  } catch (err) { next(err) }
});

// Assuming Book, Review, catchAsyncErrors, and ErrorHandler are defined and imported

export const deletebook = catchAsyncErrors(async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    // 1. Check if the book exists
    if (!book) {
      return next(new ErrorHandler('Book not found', 404));
    } 

    // 2. Check Authorization (Only the creator can delete it)
    // Ensure req.user._id is checked for existence and use strict comparison for safety
    if (!req.user || (book.createdBy && !book.createdBy.equals(req.user._id))) {
      return next(new ErrorHandler('Not Allowed', 403));
    }

    // 3. Delete all associated reviews first
    await Review.deleteMany({ book: book._id });

    // 4. Corrected: Use the non-deprecated .deleteOne() method
    // Note: If you want to delete by ID directly and skip the above find, 
    // you could use await Book.findByIdAndDelete(req.params.id); 
    // but since we already fetched 'book' for auth, using .deleteOne() is fine.
    await book.deleteOne(); 

    res.json({ success: true, message: 'Book and associated reviews deleted successfully' });
    
  } catch (err) { 
    // Pass any unexpected errors to the error handler
    next(err); 
  }
});