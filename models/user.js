const mongoose = require("mongoose");

const { Schema } = mongoose;

const userSchema = new Schema({

    email: String,
    firstName: String,
    lastName: String,
    phoneNumber: String,
    password: String

});

const User = mongoose.model("User", userSchema);

module.exports = User;