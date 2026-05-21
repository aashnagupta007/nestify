const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const cloudinary = require("cloudinary").v2;

module.exports.isLoggedIn = (req, res, next)=> {
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("failure", "You must be logged in to use this functionality!");
        return res.redirect("/users/login");
    }

    next();
};

module.exports.saveRedirectUrl = (req, res, next)=> {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }

    next();
};

module.exports.isOwner = async (req, res, next)=> {

    if(!req.isAuthenticated()){
        req.flash("error", "You must be logged in first");
        return res.redirect("/users/login");
    }

    let { id } = req.params;

    let listing = await Listing.findById(id);

    if(!listing.owner._id.equals(req.user._id)){
        req.flash("error", "You don't have permission to perform this functionality");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.isAuthor = async (req, res, next)=> {

    if(!req.isAuthenticated()){
        req.flash("error", "You must be logged in first");
        return res.redirect("/users/login");
    }

    let { id, reviewId } = req.params;

    let review = await Review.findById(reviewId);

    if(!review.author._id.equals(req.user._id)){
        req.flash("error", "You don't have permission to delete this review");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.validateListing = async (req, res, next)=> {
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=> el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    else{
        next();
    }
};

module.exports.validateReview = async (req, res, next)=> {
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=> el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    else{
        next();
    }
};

module.exports.validateLocation = async (req, res, next) => {
    try {
        let location = req.body.listing.location;

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
            {
                headers: {
                    "User-Agent": "Nestify/1.0"
                }
            }
        );

        if (!response.ok) {
            throw new Error("API failed");
        }

        const data = await response.json();

        if (data.length === 0) {
            if (req.file && req.file.filename) {
                await cloudinary.uploader.destroy(req.file.filename);
            }
            req.flash("error", "Invalid location");

            return res.redirect(req.get("Referrer") || "/listings");
        }

        next();

    } catch(err) {
        console.log(err);
        
        if (req.file && req.file.filename) {
            await cloudinary.uploader.destroy(req.file.filename);
        }

        req.flash(
            "error",
            "Location service temporarily unavailable"
        );

        return res.redirect(req.get("Referrer") || "/listings");
    }
};