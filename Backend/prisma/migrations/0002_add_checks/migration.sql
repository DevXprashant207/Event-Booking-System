-- Add domain integrity checks
ALTER TABLE "events"
  ADD CONSTRAINT "events_ticket_price_non_negative" CHECK ("ticket_price" >= 0),
  ADD CONSTRAINT "events_total_seats_non_negative" CHECK ("total_seats" >= 0),
  ADD CONSTRAINT "events_available_seats_non_negative" CHECK ("available_seats" >= 0),
  ADD CONSTRAINT "events_available_seats_lte_total" CHECK ("available_seats" <= "total_seats");

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_tickets_positive" CHECK ("tickets" >= 1),
  ADD CONSTRAINT "bookings_total_price_non_negative" CHECK ("total_price" >= 0);
