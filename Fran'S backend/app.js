const express = require('express');
const cors = require('cors');
const cookieParser = require("cookie-parser");
const errorMiddleware = require("./middlewares/error")

const app = express();

// Middlewares
app.use(cors({
    origin:[`${process.env.FRONTEND_URI}`],
    credentials:true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
const userRoute = require("./router/userRouter.js");
const optionsRoute = require("./router/optionRouter.js");
const productRoute = require("./router/productRouter.js");

app.use("/api/v1",userRoute)
app.use("/api/v1",optionsRoute)
app.use("/api/v1",productRoute)

// error 
app.use(errorMiddleware)

// Export app for use in server or tests
module.exports = app;



