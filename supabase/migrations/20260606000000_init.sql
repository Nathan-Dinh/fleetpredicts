


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."get_my_organization_id"() RETURNS "uuid"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  org_id uuid;
BEGIN
  SELECT organization_id INTO org_id
  FROM public.users
  WHERE user_id = auth.jwt() ->> 'sub'
  LIMIT 1;
  RETURN org_id;
END;
$$;


ALTER FUNCTION "public"."get_my_organization_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_my_role"() RETURNS "text"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  user_role text;
BEGIN
  SELECT role INTO user_role
  FROM public.users
  WHERE user_id = auth.jwt() ->> 'sub'
  LIMIT 1;
  RETURN user_role;
END;
$$;


ALTER FUNCTION "public"."get_my_role"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."dvir_reports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "trip_id" "uuid" NOT NULL,
    "tire_status" boolean DEFAULT true NOT NULL,
    "brake_status" boolean DEFAULT true NOT NULL,
    "battery_status" boolean DEFAULT true NOT NULL,
    "completed_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."dvir_reports" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."maintenance_records" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "vehicle_id" "uuid" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "maintenance_type_id" "uuid" NOT NULL,
    "service_date" timestamp with time zone NOT NULL,
    "mileage_at_service" integer NOT NULL,
    "next_due_date" timestamp with time zone,
    "next_due_mileage" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."maintenance_records" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."maintenance_types" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."maintenance_types" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ml_predictions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "vehicle_id" "uuid" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "probability" double precision,
    "prediction" smallint,
    "tier" "text",
    "features_encoded" "jsonb",
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "completed_at" timestamp with time zone,
    CONSTRAINT "ml_predictions_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'complete'::"text", 'failed'::"text"]))),
    CONSTRAINT "ml_predictions_tier_check" CHECK ((("tier" IS NULL) OR ("tier" = ANY (ARRAY['Healthy'::"text", 'Attention Needed'::"text", 'Maintenance Required'::"text"]))))
);


ALTER TABLE "public"."ml_predictions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."organizations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "auth0_org_id" "uuid",
    "fuel_price_per_gallon" numeric,
    "reimbursement_rate" numeric
);


ALTER TABLE "public"."organizations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."safety_checks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "vehicle_id" "uuid" NOT NULL,
    "completed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "checked_items" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "total_items" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "mechanic_name" "text" DEFAULT ''::"text" NOT NULL,
    "mechanic_license" "text" DEFAULT ''::"text" NOT NULL,
    "mechanic_phone" "text" DEFAULT ''::"text" NOT NULL,
    "mechanic_signature" boolean DEFAULT false NOT NULL
);


ALTER TABLE "public"."safety_checks" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."trips" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "vehicle_id" "uuid",
    "date" "date" NOT NULL,
    "purpose" "text" NOT NULL,
    "distance_miles" numeric NOT NULL,
    "start_location" "text",
    "end_location" "text",
    "notes" "text",
    "reimbursement_rate" integer DEFAULT 67 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "driver_id" "uuid",
    "start_coords" "jsonb",
    "end_coords" "jsonb",
    "route_geometry" "jsonb",
    "route_duration_seconds" integer,
    "weather_conditions" "jsonb",
    "fuel_cost_estimate" numeric,
    "traffic_score" numeric,
    "departure_datetime" timestamp with time zone
);


ALTER TABLE "public"."trips" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "text" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "first_name" "text" NOT NULL,
    "last_name" "text" NOT NULL,
    "email" "text" NOT NULL,
    "role" "text" DEFAULT 'member'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "users_role_check" CHECK (("role" = ANY (ARRAY['owner'::"text", 'admin'::"text", 'member'::"text"])))
);


ALTER TABLE "public"."users" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."vehicles" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "make" "text" NOT NULL,
    "model" "text" NOT NULL,
    "year" integer NOT NULL,
    "license_plate" "text" NOT NULL,
    "vin" "text",
    "status" "text" DEFAULT 'available'::"text" NOT NULL,
    "current_mileage" integer DEFAULT 0 NOT NULL,
    "last_maintenance_date" timestamp with time zone,
    "next_maintenance_due" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "assigned_driver_id" "uuid",
    "mpg" numeric,
    CONSTRAINT "vehicles_status_check" CHECK (("status" = ANY (ARRAY['available'::"text", 'in_use'::"text", 'maintenance'::"text", 'retired'::"text"])))
);


ALTER TABLE "public"."vehicles" OWNER TO "postgres";


ALTER TABLE ONLY "public"."dvir_reports"
    ADD CONSTRAINT "dvir_reports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."dvir_reports"
    ADD CONSTRAINT "dvir_reports_trip_id_key" UNIQUE ("trip_id");



ALTER TABLE ONLY "public"."maintenance_records"
    ADD CONSTRAINT "maintenance_records_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."maintenance_types"
    ADD CONSTRAINT "maintenance_types_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."maintenance_types"
    ADD CONSTRAINT "maintenance_types_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ml_predictions"
    ADD CONSTRAINT "ml_predictions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."organizations"
    ADD CONSTRAINT "organizations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."safety_checks"
    ADD CONSTRAINT "safety_checks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."trips"
    ADD CONSTRAINT "trips_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."vehicles"
    ADD CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id");



CREATE INDEX "dvir_reports_completed_at_idx" ON "public"."dvir_reports" USING "btree" ("completed_at" DESC);



CREATE INDEX "dvir_reports_trip_id_idx" ON "public"."dvir_reports" USING "btree" ("trip_id");



CREATE INDEX "maintenance_records_maintenance_type_id_idx" ON "public"."maintenance_records" USING "btree" ("maintenance_type_id");



CREATE INDEX "maintenance_records_organization_id_idx" ON "public"."maintenance_records" USING "btree" ("organization_id");



CREATE INDEX "maintenance_records_vehicle_id_idx" ON "public"."maintenance_records" USING "btree" ("vehicle_id");



CREATE INDEX "ml_predictions_organization_id_idx" ON "public"."ml_predictions" USING "btree" ("organization_id");



CREATE INDEX "ml_predictions_status_idx" ON "public"."ml_predictions" USING "btree" ("status");



CREATE INDEX "ml_predictions_vehicle_id_created_at_idx" ON "public"."ml_predictions" USING "btree" ("vehicle_id", "created_at" DESC);



CREATE INDEX "safety_checks_completed_at_idx" ON "public"."safety_checks" USING "btree" ("completed_at" DESC);



CREATE INDEX "safety_checks_organization_id_idx" ON "public"."safety_checks" USING "btree" ("organization_id");



CREATE INDEX "safety_checks_user_id_idx" ON "public"."safety_checks" USING "btree" ("user_id");



CREATE INDEX "safety_checks_vehicle_id_idx" ON "public"."safety_checks" USING "btree" ("vehicle_id");



CREATE INDEX "trips_date_idx" ON "public"."trips" USING "btree" ("date");



CREATE INDEX "trips_driver_id_idx" ON "public"."trips" USING "btree" ("driver_id");



CREATE INDEX "trips_organization_id_idx" ON "public"."trips" USING "btree" ("organization_id");



CREATE INDEX "trips_user_id_idx" ON "public"."trips" USING "btree" ("user_id");



CREATE INDEX "trips_vehicle_id_idx" ON "public"."trips" USING "btree" ("vehicle_id");



CREATE UNIQUE INDEX "users_email_organization_idx" ON "public"."users" USING "btree" ("email", "organization_id");



CREATE INDEX "users_organization_id_idx" ON "public"."users" USING "btree" ("organization_id");



CREATE INDEX "users_user_id_idx" ON "public"."users" USING "btree" ("user_id");



CREATE INDEX "vehicles_assigned_driver_id_idx" ON "public"."vehicles" USING "btree" ("assigned_driver_id");



CREATE INDEX "vehicles_organization_id_idx" ON "public"."vehicles" USING "btree" ("organization_id");



CREATE INDEX "vehicles_status_idx" ON "public"."vehicles" USING "btree" ("status");



ALTER TABLE ONLY "public"."dvir_reports"
    ADD CONSTRAINT "dvir_reports_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."maintenance_records"
    ADD CONSTRAINT "maintenance_records_maintenance_type_id_fkey" FOREIGN KEY ("maintenance_type_id") REFERENCES "public"."maintenance_types"("id");



ALTER TABLE ONLY "public"."maintenance_records"
    ADD CONSTRAINT "maintenance_records_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."maintenance_records"
    ADD CONSTRAINT "maintenance_records_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ml_predictions"
    ADD CONSTRAINT "ml_predictions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ml_predictions"
    ADD CONSTRAINT "ml_predictions_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."safety_checks"
    ADD CONSTRAINT "safety_checks_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."safety_checks"
    ADD CONSTRAINT "safety_checks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."safety_checks"
    ADD CONSTRAINT "safety_checks_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."trips"
    ADD CONSTRAINT "trips_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."trips"
    ADD CONSTRAINT "trips_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."trips"
    ADD CONSTRAINT "trips_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."trips"
    ADD CONSTRAINT "trips_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."vehicles"
    ADD CONSTRAINT "vehicles_assigned_driver_id_fkey" FOREIGN KEY ("assigned_driver_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."vehicles"
    ADD CONSTRAINT "vehicles_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."vehicles"
    ADD CONSTRAINT "vehicles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Authenticated users can view maintenance types" ON "public"."maintenance_types" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "No authenticated user can insert organizations" ON "public"."organizations" FOR INSERT WITH CHECK (false);



CREATE POLICY "Users can delete dvir reports in their organization" ON "public"."dvir_reports" FOR DELETE USING ((( SELECT "trips"."organization_id"
   FROM "public"."trips"
  WHERE ("trips"."id" = "dvir_reports"."trip_id")) = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can delete maintenance records in their organization" ON "public"."maintenance_records" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can delete ml predictions in their organization" ON "public"."ml_predictions" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can delete safety checks in their organizations" ON "public"."safety_checks" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Owners can delete their own organizations" ON "public"."organizations" FOR DELETE USING (("id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = 'owner'::"text"));



CREATE POLICY "Users can delete trips in their organizations" ON "public"."trips" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can delete users in their organizations" ON "public"."users" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Admins can delete vehicles in their organizations" ON "public"."vehicles" FOR DELETE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can insert dvir reports in their organization" ON "public"."dvir_reports" FOR INSERT WITH CHECK ((( SELECT "trips"."organization_id"
   FROM "public"."trips"
  WHERE ("trips"."id" = "dvir_reports"."trip_id")) = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can insert maintenance records in their organization" ON "public"."maintenance_records" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can insert ml predictions in their organization" ON "public"."ml_predictions" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can insert safety checks in their organizations" ON "public"."safety_checks" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can insert trips in their organizations" ON "public"."trips" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can insert users in their organizations" ON "public"."users" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Admins can insert vehicles in their organizations" ON "public"."vehicles" FOR INSERT WITH CHECK (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can update dvir reports in their organization" ON "public"."dvir_reports" FOR UPDATE USING ((( SELECT "trips"."organization_id"
   FROM "public"."trips"
  WHERE ("trips"."id" = "dvir_reports"."trip_id")) = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can update maintenance records in their organization" ON "public"."maintenance_records" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can update ml predictions in their organization" ON "public"."ml_predictions" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can update their own organizations" ON "public"."organizations" FOR UPDATE USING (("id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can update trips in their organizations" ON "public"."trips" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Admins can update users in their organizations" ON "public"."users" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Admins can update vehicles in their organizations" ON "public"."vehicles" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()) AND ("public"."get_my_role"() = ANY (ARRAY['owner'::"text", 'admin'::"text"])));



CREATE POLICY "Users can view dvir reports in their organization" ON "public"."dvir_reports" FOR SELECT USING ((( SELECT "trips"."organization_id"
   FROM "public"."trips"
  WHERE ("trips"."id" = "dvir_reports"."trip_id")) = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view maintenance records in their organization" ON "public"."maintenance_records" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view ml predictions in their organization" ON "public"."ml_predictions" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can update safety checks in their organizations" ON "public"."safety_checks" FOR UPDATE USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view safety checks in their organizations" ON "public"."safety_checks" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view their own organizations" ON "public"."organizations" FOR SELECT USING (("id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view trips in their organizations" ON "public"."trips" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view users in their organizations" ON "public"."users" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



CREATE POLICY "Users can view vehicles in their organizations" ON "public"."vehicles" FOR SELECT USING (("organization_id" = "public"."get_my_organization_id"()));



ALTER TABLE "public"."dvir_reports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."maintenance_records" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."maintenance_types" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."ml_predictions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."organizations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."safety_checks" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."trips" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."vehicles" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";






















































































































































GRANT ALL ON FUNCTION "public"."get_my_organization_id"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_my_organization_id"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_my_organization_id"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_my_role"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_my_role"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_my_role"() TO "service_role";


















GRANT ALL ON TABLE "public"."dvir_reports" TO "anon";
GRANT ALL ON TABLE "public"."dvir_reports" TO "authenticated";
GRANT ALL ON TABLE "public"."dvir_reports" TO "service_role";



GRANT ALL ON TABLE "public"."maintenance_records" TO "anon";
GRANT ALL ON TABLE "public"."maintenance_records" TO "authenticated";
GRANT ALL ON TABLE "public"."maintenance_records" TO "service_role";



GRANT ALL ON TABLE "public"."maintenance_types" TO "anon";
GRANT ALL ON TABLE "public"."maintenance_types" TO "authenticated";
GRANT ALL ON TABLE "public"."maintenance_types" TO "service_role";



GRANT ALL ON TABLE "public"."ml_predictions" TO "anon";
GRANT ALL ON TABLE "public"."ml_predictions" TO "authenticated";
GRANT ALL ON TABLE "public"."ml_predictions" TO "service_role";



GRANT ALL ON TABLE "public"."organizations" TO "anon";
GRANT ALL ON TABLE "public"."organizations" TO "authenticated";
GRANT ALL ON TABLE "public"."organizations" TO "service_role";



GRANT ALL ON TABLE "public"."safety_checks" TO "anon";
GRANT ALL ON TABLE "public"."safety_checks" TO "authenticated";
GRANT ALL ON TABLE "public"."safety_checks" TO "service_role";



GRANT ALL ON TABLE "public"."trips" TO "anon";
GRANT ALL ON TABLE "public"."trips" TO "authenticated";
GRANT ALL ON TABLE "public"."trips" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";



GRANT ALL ON TABLE "public"."vehicles" TO "anon";
GRANT ALL ON TABLE "public"."vehicles" TO "authenticated";
GRANT ALL ON TABLE "public"."vehicles" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































