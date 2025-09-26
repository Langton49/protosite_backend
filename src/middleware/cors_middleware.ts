import cors from "cors";

const allowedOrigins = [
  "https://localhost:5173",
  "http://localhost:5173",
  "https://www.canva.com",
  "https://canva.com",
  "https://app-aagq8negeak.canva-apps.com",
  "https://jade-crisp-6f1ef0.netlify.app",
];

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
});
