CREATE TYPE "public"."campaign_state" AS ENUM('draft', 'open', 'closed', 'published');--> statement-breakpoint
CREATE TYPE "public"."criterion_source" AS ENUM('column', 'attribute');--> statement-breakpoint
CREATE TYPE "public"."cefr_level" AS ENUM('A2', 'B1', 'B2', 'C1', 'C2');--> statement-breakpoint
CREATE TYPE "public"."continent" AS ENUM('europe', 'asia', 'north-america', 'africa', 'south-america', 'oceania');--> statement-breakpoint
CREATE TYPE "public"."exchange_period" AS ENUM('S1', 'S2', 'year');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('student', 'admin');--> statement-breakpoint
CREATE TYPE "public"."english_test" AS ENUM('TOEIC', 'IELTS');--> statement-breakpoint
CREATE TABLE "campaigns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"state" "campaign_state" DEFAULT 'draft' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "campaigns" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "criteria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"description" text,
	"source" "criterion_source" NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "criteria_key_unique" UNIQUE("key")
);
--> statement-breakpoint
ALTER TABLE "criteria" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "destinations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_local" text,
	"city" text NOT NULL,
	"country" text NOT NULL,
	"country_code" text NOT NULL,
	"continent" "continent" NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"wikidata_id" text NOT NULL,
	"website" text NOT NULL,
	"ranking" jsonb NOT NULL,
	"engineering_programs" text NOT NULL,
	"sources" jsonb NOT NULL,
	"notes" text,
	"seats" integer,
	"min_gpa" numeric(3, 2),
	"min_english_level" "cefr_level",
	"teaching_languages" text[],
	"duration_months" integer,
	"period" "exchange_period",
	"tuition_fees_eur" integer,
	"description" text,
	"cost_of_living" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "destinations_slug_unique" UNIQUE("slug"),
	CONSTRAINT "destinations_wikidata_id_unique" UNIQUE("wikidata_id"),
	CONSTRAINT "destinations_country_code_format" CHECK ("destinations"."country_code" ~ '^[A-Z]{2}$'),
	CONSTRAINT "destinations_latitude_range" CHECK ("destinations"."latitude" between -90 and 90),
	CONSTRAINT "destinations_longitude_range" CHECK ("destinations"."longitude" between -180 and 180),
	CONSTRAINT "destinations_seats_positive" CHECK ("destinations"."seats" > 0),
	CONSTRAINT "destinations_min_gpa_range" CHECK ("destinations"."min_gpa" between 0 and 4),
	CONSTRAINT "destinations_duration_months_positive" CHECK ("destinations"."duration_months" > 0),
	CONSTRAINT "destinations_tuition_fees_eur_non_negative" CHECK ("destinations"."tuition_fees_eur" >= 0)
);
--> statement-breakpoint
ALTER TABLE "destinations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"role" "user_role" NOT NULL,
	"student_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_student_id_unique" UNIQUE("student_id"),
	CONSTRAINT "profiles_role_student" CHECK (("profiles"."role" = 'student') = ("profiles"."student_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "students" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_id" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"gpa" numeric(3, 2) NOT NULL,
	"english_test" "english_test" NOT NULL,
	"english_score" numeric(4, 1) NOT NULL,
	"associative_score" integer NOT NULL,
	"attributes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"wishes_version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "students_external_id_unique" UNIQUE("external_id"),
	CONSTRAINT "students_email_unique" UNIQUE("email"),
	CONSTRAINT "students_gpa_range" CHECK ("students"."gpa" between 0 and 4),
	CONSTRAINT "students_english_score_range" CHECK (("students"."english_test" = 'TOEIC' and "students"."english_score" between 10 and 990 and "students"."english_score" = trunc("students"."english_score"))
        or ("students"."english_test" = 'IELTS' and "students"."english_score" between 0 and 9 and "students"."english_score" * 2 = trunc("students"."english_score" * 2))),
	CONSTRAINT "students_associative_score_range" CHECK ("students"."associative_score" between 0 and 100),
	CONSTRAINT "students_attributes_object" CHECK (jsonb_typeof("students"."attributes") = 'object'),
	CONSTRAINT "students_wishes_version_positive" CHECK ("students"."wishes_version" >= 1)
);
--> statement-breakpoint
ALTER TABLE "students" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "wishes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"destination_id" uuid NOT NULL,
	"rank" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wishes_student_rank_unique" UNIQUE("student_id","rank"),
	CONSTRAINT "wishes_student_destination_unique" UNIQUE("student_id","destination_id"),
	CONSTRAINT "wishes_rank_range" CHECK ("wishes"."rank" between 1 and 5)
);
--> statement-breakpoint
ALTER TABLE "wishes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishes" ADD CONSTRAINT "wishes_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishes" ADD CONSTRAINT "wishes_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "campaigns_single_active" ON "campaigns" USING btree ("is_active") WHERE "campaigns"."is_active";--> statement-breakpoint
CREATE INDEX "wishes_destination_id_idx" ON "wishes" USING btree ("destination_id");