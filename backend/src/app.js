import express from "express";
import cors from "cors";
import chatRouter from "./routes/chat.routes.js"
const app = express();

app.use(cors());

app.use(express.json({
    limit: "16kb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}));

app.get("/", (req, res) =>{
    res.send("MyGPT Backend is Running");
})

app.use("/api/chat", chatRouter);

export { app };