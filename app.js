if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dbUrl = process.env.MONGODB_ATLAS;

main()
    .then(()=> {
        console.log("connected to database");
    })
    .catch((err)=> {
        console.log(err);
    });

async function main(){
    //mongoose.connect('mongodb://127.0.0.1:27017/test');
    //await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
    await mongoose.connect(dbUrl);
};

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 3600,
    secret: process.env.SECRET,
});

store.on("error", (err) => {
    console.log("SESSION STORE ERROR", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next)=> {
    res.locals.success = req.flash("success");
    res.locals.failure = req.flash("failure");
    res.locals.error = req.flash("error");
    res.locals.curUser = req.user;
    next();
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/users", userRouter);

/* app.get("/registerDemoUser", async(req, res)=> {
    let fakeUser = new User({
        email: "pixelorbit27@gmail.com",
        username: "Maggie Doe"
    });

    let newUser = await User.register(fakeUser, "Mypasswrd");
    res.send(newUser);
}); */

/* app.get("/testListing", async (req, res)=> {
    let sampleListing = new Listing({
        title: "My new villa",
        description: "By the beach",
        price: 7000, 
        location: "Mumbai, Maharashtra",
        country: "India"
    });

    await sampleListing.save();
    console.log("sample was saved");
    res.send("Testing done");
}); */

//Handling Errors
/* app.use((err, req, res, next)=> {
    res.send("Something went wrong");
}); */

app.use((req, res, next)=> {
    next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next)=> {
    let {status = 500, message = "Something went wrong"} = err;
    res.status(status).render("error.ejs", {err});
});

app.listen(8080, ()=> {
    console.log("Server listening");
});