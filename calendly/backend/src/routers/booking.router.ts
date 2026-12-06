import { Router } from "express";
import { requireUserId } from "../middlewares/require.user.id.js";
import {cancelBooking, createBooking } from "../controllers/booking.controller.js"
import { validate } from "../middlewares/validate.js";
import { createBookingSchema } from "../dtos/booking.dto.js";
import { bookingsHostSearchSchema } from "../dtos/booking.dto.js";
import { listSlotsByfilterAndDate } from "../controllers/booking.controller.js";

export const bookingRouter: Router = Router();

bookingRouter.use(requireUserId);


bookingRouter.post("/",validate(createBookingSchema),createBooking);
bookingRouter.get("/",validate(bookingsHostSearchSchema),listSlotsByfilterAndDate)
bookingRouter.delete("/:booking_id", cancelBooking);
