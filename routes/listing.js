const express = require("express");
const router = express.Router();
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const passport = require("passport");
const {isLoggedIn, isOwner, validateListing, saveRedirectUrl, validateLocation} = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const multer = require("multer");

if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});

//LISTING ROUTES
//Index Route, Create Route
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single("listing[image]"), validateLocation, validateListing, wrapAsync(listingController.createListing));
    /* TESTING IMAGE UPLOAD VIA FORM
    .post(upload.single("listing[image]"), (req, res)=> {
        res.send(req.file);
    }); */

//CREATE-> new and create
//New Route - written before Show Route so that "new" is not checked for id first which gives err
router.get("/new", isLoggedIn, listingController.renderNewForm);

//Update Route, Show Route
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single("listing[image]"), validateLocation, validateListing, wrapAsync(listingController.updateListing));

//UPDATE-> edit and update
//Edit Route
router.get("/:id/edit", 
    isLoggedIn, isOwner,
    wrapAsync(listingController.renderEditForm));

//Delete Route
router.delete("/:id/delete", isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

module.exports = router;