-- Trigram indexes for typo-tolerant cross-entity search (similarity() ranking).
-- gin_trgm_ops isn't expressible via schema.prisma, so hand-added here.
CREATE INDEX "Location_name_trgm_idx" ON "Location" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "Location_city_trgm_idx" ON "Location" USING GIN ("city" gin_trgm_ops);
CREATE INDEX "AircraftType_displayName_trgm_idx" ON "AircraftType" USING GIN ("displayName" gin_trgm_ops);
CREATE INDEX "AircraftType_icaoCode_trgm_idx" ON "AircraftType" USING GIN ("icaoCode" gin_trgm_ops);
CREATE INDEX "Airline_name_trgm_idx" ON "Airline" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "Trip_name_trgm_idx" ON "Trip" USING GIN ("name" gin_trgm_ops);
