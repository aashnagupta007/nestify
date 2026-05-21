const express = require("express");
const router = express.Router();
const ExpressError = require("../utils/ExpressError.js");
const {userSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const User = require("../models/user.js");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const userController = require("../controllers/user.js");

//Signup routes
router.route("/signup")
    .get(userController.renderSignupForm)
    .post(wrapAsync(userController.signup));

//Login routes
router.route("/login")
    .get(userController.renderLoginForm)
    .post(saveRedirectUrl,
        passport.authenticate("local", {failureRedirect: "/users/login", failureFlash: true}), 
        wrapAsync(userController.login)
    );

//Logout route
router.get("/logout", userController.logout);

module.exports = router;