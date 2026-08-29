const express = require("express");
const cors = require("cors");
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/auth");
const Todo = require("../models/todo");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.json());


app.post("/singup", async function(req,res){
    try{
        const { email, firstName, lastName, phoneNumber, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            email,
            firstName,
            lastName,
            phoneNumber,
            password: hashedPassword
        });
        res.json({
            message: "User created successfully"
        });

    } catch(e){
        console.log("SIGNUP ERROR:", e);

        res.status(500).json({
            message: e.message
        });
    }


})

app.post("/signin",async function(req,res){
    try{
        const {email, password} = req.body;

        const user = await User.findOne({
            email
        });

        if(!user){
            return res.status(403).json({
                message: "User not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if(!isPasswordCorrect){
            return res.status(403).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign({
            userId: user._id
        },process.env.JWT_SECRET);

        res.json({
            message: "Login successful",
            token: token
        });
    }
    catch(e){
        res.status(403).json({
            message : "Something went wrong"
        })
    }
})

app.post("/todos",authMiddleware,async function(req,res){
    try{
        const {title,description} = req.body;

        const todo = await Todo.create({
            title,
            description,
            userId: req.user.userId
        });

        res.json({
            message : "Todo created successfully"
        })
    }catch(e){
        res.status(403).json({
            message : "Something went wrong while creating todos"
        })
    }
})

app.get("/todos",authMiddleware,async function(req,res){
    try{
        const todos = await Todo.find({
            userId : req.user.userId
        })

        res.json({
            todos : todos
        })

    } catch(e){
        res.status(403).json({
            message : "Something went wrong while getting the info of todos"
        })
    }
})

app.get("/todos/:id",authMiddleware,async function(req,res){
    try{
        const todo = await Todo.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if(!todo){
            return res.status(403).json({
                message: "Todo not found"
            });
        }

        res.json({
            todo: todo
        });
    } catch(e){
        res.status(403).json({
            message : "Something went wrong (id is wrong )"
        })
    }
})

app.put("/todos/:id",authMiddleware,async function(req,res){
    try{
        const {title,description} = req.body;

        const todo = await Todo.findOneAndUpdate({
            _id: req.params.id,
            userId: req.user.userId
        },{
            title,
            description
        },{
            new : true
        });

        if(!todo){
            return res.status(403).json({
                message : "Todo not Found"
            })
        }

        res.json({
            message : "Todo updated successfully",
            todo : todo
        })

    } catch(e){
        res.status(403).json({
            message : "Something went wron while updating"
        })
    }
})

app.delete("/todos/:id",authMiddleware,async function(req,res){
    try{
        const todo = await Todo.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if(!todo){
            return res.status(403).json({
                message : "Todo not found"
            })
        }

        res.json({
            message : "Todo deleted successfully!!"
        })

    } catch(e){
        res.status(403).json({
            message : "Something went wrong while deleting"
        })
    }
})

module.exports = app;