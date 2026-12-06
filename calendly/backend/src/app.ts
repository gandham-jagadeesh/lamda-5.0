import express from "express";
import { Express } from "express";
import { errorHandler } from "./middlewares/error.handler.js";
import { noRouteHandler } from "./middlewares/path.handler.js";
import { userRouter } from "./routers/user.router.js";
import { eventTypeRouter } from "./routers/eventType.router.js";
import { availabilityRouter, exceptionRouter } from "../src/routers/availbility.router.js";
import { slotRouter } from "./routers/slot.router.js";
import { bookingRouter } from "./routers/booking.router.js";
import { googleRouter } from "./routers/google-auth.router.js"
const app: Express = express();


app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timeStamp: new Date().toISOString()
  });
});

app.use("/api/v1/user", userRouter);
app.use("/api/v1/eventType", eventTypeRouter);
app.use("/api/v1/rule", availabilityRouter);
app.use("/api/v1/exception", exceptionRouter);
app.use("/api/v1/slots", slotRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use("/api/v1/callback", googleRouter);

app.use(noRouteHandler);
app.use(errorHandler);

export default  app;
