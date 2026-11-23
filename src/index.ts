import { application } from "./app.js";

// On Vercel the platform owns the HTTP server and only needs the Express app;
// calling listen() there would be wrong. Everywhere else, run it ourselves.
if (!process.env.VERCEL) application.start();

export default application.app;
