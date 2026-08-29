const mongoose = require("mongoose");
const {Schema} = mongoose;

const todoSchema = new Schema({
    title : String,
    description : String,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
})

const Todo = mongoose.model("Todo", todoSchema);

module.exports = Todo;

