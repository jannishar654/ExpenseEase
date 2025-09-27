const express = require('express');
const app = express();
const mongoose = require('mongoose');
const cors = require('cors');
const session = require("express-session");
const flash = require("connect-flash");
const path = require('path');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require("./models/user.js");
const Account = require('./models/Account');

app.use(express.urlencoded({ extended: true }));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));


mongoose.connect('mongodb+srv://janni:WFC933Hn5pbElQMc@cluster0.gbtpkar.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

app.use(cors());
app.use(express.json());

const sessionOptions = {
  secret: 'yourSecretKeyHere',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
};

app.use(session(sessionOptions)); 
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());

// app.use((req, res, next) => {
//   res.set('Cache-Control', 'no-store');  
//   next();
// });


passport.use(new LocalStrategy({ usernameField: 'email' }, User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

const accountRoutes = require('./routes/account');
app.use('/accounts', accountRoutes);


app.get("/", (req, res) => {
  res.render("front");
});

app.get("/abouts", (req, res) => {
  res.render("abouts");
});

app.get("/terms", (req, res) => {
  res.render("terms");
});
const userRoute = require("./routes/user.js");
app.use("/", userRoute);

app.get('/account/all', async (req, res) => {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (err) {
    console.error("Error fetching accounts:", err);
    res.status(500).json({ message: "Error fetching data" });
  }
});


app.listen(5000, () => console.log("Server running on port 5000"));
