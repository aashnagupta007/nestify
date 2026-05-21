if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const cloudinary = require("cloudinary").v2;

const opencage = require('opencage-api-client');

module.exports.index = async (req, res)=>{
    let { category, destination } = req.query;

    //CATEGORY HANDLING
    if (!category) {
        category = [];
    }

    if (typeof category === "string") {
        category = [category];
    }

    //DESTINATION HANDLING 
    if (!destination) {
        destination = "";
    }

    let filter = {};

    //CATEGORY FILTER
    if (category.length > 0) {
        filter.categories = { $all: category };
    }

    //DESTINATION FILTER
    if (destination.trim() !== "") {
        filter.$or = [
            { country: { $regex: destination, $options: "i" } },
            { city: { $regex: destination, $options: "i" } },
            { location: { $regex: destination, $options: "i" } } // optional if you have full location field
        ];
    }

    //QUERY
    let allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        selectedCategories: category,
        destination
    });
};

module.exports.renderNewForm = (req, res)=>{
    res.render("listings/new.ejs");
};

module.exports.createListing = async (req, res) => {
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.image = { url, filename };
    newListing.owner = req.user._id;

    try {
        const geoData = await opencage.geocode({
            q: `${newListing.location}`,
            key: process.env.OPENCAGE_API_KEY
        });

        const { lat, lng } = geoData.results[0].geometry;

        newListing.geometry = {
            type: "Point",
            coordinates: [lng, lat]
        };

    } catch (error) {
        console.warn(error.message);
        newListing.geometry = {
            "type" : "Point",
            "coordinates" : [
                -122.5,
                37.7
            ]
        }; // optional fallback
    }

    await newListing.save();

    req.flash("success", "New listing created!");
    res.redirect("/listings");
};

module.exports.showListing = async (req, res)=> {
    let {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({path: "reviews", populate: {path: "author"}})
        .populate("owner");
    
    //flash
    if(!listing){
        req.flash("failure", "Listing does not exist");
        //Redirect
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", {listing});
};

module.exports.renderEditForm = async (req, res)=> {
    let {id} = req.params;
    const listing = await Listing.findById(id);

    //flash
    if(!listing){
        req.flash("failure", "Listing does not exist");
        //Redirect
        return res.redirect("/listings");
    }
        
    let previewUrl = listing.image.url;
    previewUrl = previewUrl.replace("/upload", "/upload/h_120,w_200");

    res.render("listings/edit.ejs", {listing, previewUrl});
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    let listing = await Listing.findById(id);

    Object.assign(listing, req.body.listing);

    // Always ensure geometry exists
    try {
        const geoData = await opencage.geocode({
            q: listing.location
        });

        if (geoData.results && geoData.results.length > 0) {
            const { lat, lng } = geoData.results[0].geometry;

            listing.geometry = {
                type: "Point",
                coordinates: [lng, lat]
            };
        } else {
            throw new Error("No geocoding result found");
        }

    } catch (err) {
        console.warn("Geocoding failed:", err.message);

        // IMPORTANT fallback to prevent validation crash
        listing.geometry = {
            type: "Point",
            coordinates: [0, 0]
        };
    }

    // image update
    if (req.file) {
        if (
            listing.image &&
            listing.image.filename &&
            listing.image.url &&
            listing.image.url.includes("cloudinary")
        ) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }

        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await listing.save();

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res)=> {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    
    //deleting reviews for listing
    await Review.deleteMany({_id: {$in: listing.reviews}});

    //deleting cloudinary image
    if (listing.image && listing.image.filename && listing.image.url && listing.image.url.includes("cloudinary")) {
        await cloudinary.uploader.destroy(listing.image.filename);
    }

    //deleting listing
    await Listing.findByIdAndDelete(id);

    //flash
    req.flash("success", "Listing deleted!");

    //Redirect
    res.redirect("/listings");
};