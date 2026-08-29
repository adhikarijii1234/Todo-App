const jwt = require("jsonwebtoken");

function authMiddleware(req,res,next){
    const token = req.headers.key;

    if(!token){
        return res.status(403).json({
            message : "Token Required"
        })
    }

    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decode;
        next()

    }catch(e){
        res.status(403).json({
            message : "invalid Token"
        })
    }
}

module.exports = authMiddleware;