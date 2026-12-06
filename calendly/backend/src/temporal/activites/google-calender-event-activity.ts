import { googleCalenderEvent } from "../../services/googleCalender.service.js";

interface calenderEventInput{
  userId: number
  bookingId: number,
}

export async function googleCalenderEventCreationActivity(input:calenderEventInput) {
  await googleCalenderEvent(input.userId, input.bookingId);
}
