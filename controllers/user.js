const User = require("../models/user.js");

module.exports.renderSignupForm = (req, res)=> {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next)=> {
    try{
        let {username, email, password} = req.body;
        const newUser = new User({username, email});
        const registeredUser = await User.register(newUser, password);

        //automatic login after signup
        req.login(registeredUser, (err)=> {
            if(err){
                return next(err);
            }

            //flash
            req.flash("success", `Welcome ${username}!`);

            //Redirect
            return res.redirect("/listings");
        });
    }
    catch(err){
        //flash
        req.flash("failure", err.message);

        //Redirect
        res.redirect("/users/signup");
    }
};

module.exports.renderLoginForm = (req, res)=> {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res)=> {
    //flash
    req.flash("success", `Welcome ${req.user.username}!`);

    //Redirect
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
    
};

module.exports.logout = (req, res, next)=> {
    req.logout((err)=> {
        if(err){
            return next(err);
        }

        req.flash("success", "Logged out successfully");
        res.redirect("/listings");
    });
};