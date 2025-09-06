require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const connection = require("./db/db");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");

// CORS

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3002",
      "http://localhost:5173",
      "http://globalchina.az",
      "https://globalchina.az",
      "https://www.globalchina.az",
      "http://www.globalchina.az",
    ],
    credentials: true,
  })
);
app.use(cookieParser());

// Routers
const blogRoutes = require("./routes/blogRoutes");
const adminRoutes = require("./routes/adminRoutes");
const contactRoutes = require("./routes/contactRoutes");

// Middlewares

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
connection();
app.use(express.json());

// HTTP server yaradılır
const server = http.createServer(app);

// Routes
app.use("/api/v4/blogs", blogRoutes);
app.use("/api/v4/admin", adminRoutes);
app.use("/api/v4/contact", contactRoutes);

// Port
const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`🚀 Server is running on port ${port}`));
