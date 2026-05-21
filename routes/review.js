const express = require("express");
const router = express.Router({mergeParams: true});
const ExpressError = require("../utils/ExpressError.js");
const {reviewSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isAuthor, validateReview} = require("../middleware.js");
const reviewController = require("../controllers/review.js")

//REVIEW ROUTES
//Saving Review Route
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.addNewReview));

//Delete Review Route
router.delete("/:reviewId", isLoggedIn, isAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;