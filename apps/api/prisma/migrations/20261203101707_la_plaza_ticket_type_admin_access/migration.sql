-- Allow administrators to manage ticket types on any event, while
-- organisers remain limited to ticket types belonging to their own events.
DROP POLICY "Organisers and admins can manage ticket types"
ON public."TicketType";

CREATE POLICY "Organisers and admins can manage ticket types"
ON public."TicketType"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public."Event" e
    WHERE e."id" = "TicketType"."eventId"
      AND EXISTS (
        SELECT 1
        FROM public."User" u
        WHERE u."authProviderId" = (SELECT auth.uid())::text
          AND (u."id" = e."organiserId" OR u."role" = 'ADMIN'::"UserRole")
          AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public."Event" e
    WHERE e."id" = "TicketType"."eventId"
      AND EXISTS (
        SELECT 1
        FROM public."User" u
        WHERE u."authProviderId" = (SELECT auth.uid())::text
          AND (u."id" = e."organiserId" OR u."role" = 'ADMIN'::"UserRole")
          AND u."role" IN ('ORGANISER'::"UserRole", 'ADMIN'::"UserRole")
      )
  )
);
