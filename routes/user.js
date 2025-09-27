const express = require('express');
const router = express.Router();
const User = require('../models/user');
const passport = require('passport'); 

router.get("/signup",(req,res) =>{
    res.render("register"); 

}); 

router.post("/signup" , async(req,res) =>{
    try{
        let{username,email,phoneNo,password} = req.body;
       const newUser = new User({email,username,phoneNo});
       const registeredUser = await User.register(newUser,password);
       req.flash("success","Welocme to ExpanseEase");
       res.redirect("/login");
    
    } catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
    
}); 


router.get("/login",(req,res)=>{

    res.render("login"); 
}); 
router.get("/index", (req, res) => {
    res.render("index"); 
  });

router.post("/login", passport.authenticate('local', {
    failureRedirect: '/login',
    failureFlash: true,
    successRedirect: '/index', 
    successFlash: 'Welcome to ExpanseEase, you are logged in' 
}));

router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out successfully");
        res.redirect("/login"); 
    });
});



module.exports = router; 
