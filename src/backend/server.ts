import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";
import { initializeDatabase, closeDatabase } from "./repositories/database.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { signupHandler, signinHandler, signoutHandler } from "./handlers/auth.handler.js";
import {
  indexHandler,
  signupPageHandler,
  signinPageHandler,
  welcomeHandler,
} from "./handlers/page.handler.js";
import { SERVER_PORT } from "./config/constants.js";
import nunjucks from "nunjucks";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Initialize database
initializeDatabase();

// Middleware
app.use(express.static(path.join(__dirname, "../frontend")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

// View engine - Configure nunjucks
const viewsPath = path.join(__dirname, "./templates");
nunjucks.configure(viewsPath, {
  autoescape: true,
  express: app,
});
app.set("view engine", "njk");
app.set("views", viewsPath);

// Session middleware
app.use(authMiddleware);

// Routes - Pages
app.get("/", indexHandler);
app.get("/signup", signupPageHandler);
app.get("/signin", signinPageHandler);
app.get("/welcome", welcomeHandler);

// Routes - Auth
app.post("/auth/signup", signupHandler);
app.post("/auth/signin", signinHandler);
app.post("/auth/signout", signoutHandler);

// Error handling middleware (must be last)
app.use(errorMiddleware);

// Start server
app.listen(SERVER_PORT, () => {
  console.log(`Server is running on http://localhost:${SERVER_PORT}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down...");
  closeDatabase();
  process.exit(0);
});
