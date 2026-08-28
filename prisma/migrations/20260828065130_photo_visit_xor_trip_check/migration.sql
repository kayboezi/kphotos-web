-- Exactly one of visitId / tripId must be set on a Photo — never both, never neither.
-- Not expressible declaratively in schema.prisma, so hand-added here.
ALTER TABLE "Photo" ADD CONSTRAINT "photo_visit_xor_trip" CHECK (
  ((("visitId" IS NOT NULL))::int + (("tripId" IS NOT NULL))::int) = 1
);
