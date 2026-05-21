const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

module.exports.addNewReview = async (req, res)=> {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    
    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save(); //changes need to be saved asynchronously

    //flash
    req.flash("success", "New review added!");

    //Redirect
    res.redirect(`/listings/${id}`);
};

module.exports.deleteReview = async (req, res)=> {
    let {id, reviewId} = req.params;

    await Review.findByIdAndDelete(reviewId);
    await Listing.findByIdAndUpdate(id, { $pull: {reviews: reviewId} });

    //flash
    req.flash("success", "Review deleted!");

    //Redirect
    res.redirect(`/listings/${id}`);
};