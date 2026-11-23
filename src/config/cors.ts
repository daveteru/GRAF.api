import { CorsOptions } from "cors";

export const corsOptions: CorsOptions = {
  origin: [
    "http://localhost:3000",
    ...(process.env.BASE_URL_FE ? [process.env.BASE_URL_FE] : []),
  ],
  credentials: true,
};
