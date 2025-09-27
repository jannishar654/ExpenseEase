const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const passportLocalMongoose = require('passport-local-mongoose');

const userSchema = new Schema({
    username: {                    
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique : true
    },
    phoneNo: {
        type: String,
        required: true
    }
});

// ✅ Tell passport-local-mongoose to use `email` instead of default `username`
userSchema.plugin(passportLocalMongoose, {
    usernameField: 'email'
});

module.exports = mongoose.model('User', userSchema);
