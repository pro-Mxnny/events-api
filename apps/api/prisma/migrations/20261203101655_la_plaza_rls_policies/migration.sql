-- Enable Row Level Security and apply least-privilege Data API grants.
-- Supabase Auth IDs map to public."User"."authProviderId".
-- Booking and ticket writes stay in the trusted Express API until its
-- verified-auth flow is connected to Supabase Auth.

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Event" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TicketType" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Booking" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Ticket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ThemePreference" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public."User", public."Event", public."TicketType",
  public."Booking", public."Ticket", public."ThemePreference"
FROM anon, authenticated;

GRANT SELECT ON TABLE public."User" TO authenticated;
GRANT SELECT ON TABLE public."Event" TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public."Event" TO authenticated;
GRANT SELECT ON TABLE public."TicketType" TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public."TicketType" TO authenticated;
GRANT SELECT ON TABLE public."Booking" TO authenticated;
GRANT SELECT ON TABLE public."Ticket" TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."ThemePreference" TO authenticated;

CREATE POLICY "Users can read their own profile"
ON public."User" FOR SELECT TO authenticated
USING ("authProviderId" = (SELECT auth.uid())::text);

CREATE POLICY "Public can read published events and owners can read theirs"
ON public."Event" FOR SELECT TO anon, authenticated
USING (
  "status" = 'PUBLISHED'::"EventStatus"
  OR EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND (u."id" = "Event"."organiserId" OR u."role" = 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Organisers and admins can create events"
ON public."Event" FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND u."id" = "Event"."organiserId"
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Organisers and admins can update their events"
ON public."Event" FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND (u."id" = "Event"."organiserId" OR u."role" = 'ADMIN'::"UserRole")
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND (u."id" = "Event"."organiserId" OR u."role" = 'ADMIN'::"UserRole")
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Organisers and admins can delete their events"
ON public."Event" FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND (u."id" = "Event"."organiserId" OR u."role" = 'ADMIN'::"UserRole")
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Public can read ticket types for published events"
ON public."TicketType" FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Event" e
    WHERE e."id" = "TicketType"."eventId"
      AND (
        e."status" = 'PUBLISHED'::"EventStatus"
        OR EXISTS (
          SELECT 1 FROM public."User" u
          WHERE u."authProviderId" = (SELECT auth.uid())::text
            AND (u."id" = e."organiserId" OR u."role" = 'ADMIN'::"UserRole")
        )
      )
  )
);

CREATE POLICY "Organisers and admins can manage ticket types"
ON public."TicketType" FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Event" e
    JOIN public."User" u ON u."id" = e."organiserId"
    WHERE e."id" = "TicketType"."eventId"
      AND u."authProviderId" = (SELECT auth.uid())::text
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."Event" e
    JOIN public."User" u ON u."id" = e."organiserId"
    WHERE e."id" = "TicketType"."eventId"
      AND u."authProviderId" = (SELECT auth.uid())::text
      AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Attendees and event organisers can read bookings"
ON public."Booking" FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."authProviderId" = (SELECT auth.uid())::text
      AND u."id" = "Booking"."attendeeId"
  )
  OR EXISTS (
    SELECT 1
    FROM public."Event" e
    JOIN public."User" u ON u."authProviderId" = (SELECT auth.uid())::text
    WHERE e."id" = "Booking"."eventId"
      AND (e."organiserId" = u."id" OR u."role" = 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Attendees and event organisers can read tickets"
ON public."Ticket" FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public."Booking" b
    JOIN public."User" u ON u."authProviderId" = (SELECT auth.uid())::text
    LEFT JOIN public."Event" e ON e."id" = b."eventId"
    WHERE b."id" = "Ticket"."bookingId"
      AND (b."attendeeId" = u."id" OR e."organiserId" = u."id" OR u."role" = 'ADMIN'::"UserRole")
  )
);

CREATE POLICY "Users can read their own theme preference"
ON public."ThemePreference" FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."id" = "ThemePreference"."userId"
      AND u."authProviderId" = (SELECT auth.uid())::text
  )
);

CREATE POLICY "Users can create their own theme preference"
ON public."ThemePreference" FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."id" = "ThemePreference"."userId"
      AND u."authProviderId" = (SELECT auth.uid())::text
  )
);

CREATE POLICY "Users can update their own theme preference"
ON public."ThemePreference" FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."id" = "ThemePreference"."userId"
      AND u."authProviderId" = (SELECT auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."id" = "ThemePreference"."userId"
      AND u."authProviderId" = (SELECT auth.uid())::text
  )
);

CREATE POLICY "Users can delete their own theme preference"
ON public."ThemePreference" FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."User" u
    WHERE u."id" = "ThemePreference"."userId"
      AND u."authProviderId" = (SELECT auth.uid())::text
  )
);
