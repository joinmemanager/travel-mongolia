import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Сурталчилгааны баннер (payload/ads.ts): ads, ads_locales (alt), ad_settings (global) хүснэгтүүд — зөвхөн НЭМНЭ.
// media-д хүрэхгүй: R2 plugin-ийн prefix/_objectkey багана хэвээр (хуурамч R2_* утгаар генерацласан, team_v2-тэй адил).

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ads_placement" AS ENUM('header-below', 'in-content', 'sidebar', 'footer-above');
  CREATE TYPE "public"."enum_ads_page_scope" AS ENUM('all', 'sections', 'pages');
  CREATE TABLE "ads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"placement" "enum_ads_placement" DEFAULT 'header-below' NOT NULL,
  	"image_desktop_id" integer NOT NULL,
  	"image_mobile_id" integer,
  	"href" varchar NOT NULL,
  	"page_scope" "enum_ads_page_scope" DEFAULT 'all' NOT NULL,
  	"sections" varchar,
  	"paths" varchar,
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"active" boolean DEFAULT true,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ads_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ad_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_below_enabled" boolean DEFAULT true,
  	"header_below_desktop_width" numeric DEFAULT 728,
  	"header_below_desktop_height" numeric DEFAULT 90,
  	"header_below_mobile_width" numeric DEFAULT 320,
  	"header_below_mobile_height" numeric DEFAULT 100,
  	"in_content_enabled" boolean DEFAULT true,
  	"in_content_desktop_width" numeric DEFAULT 300,
  	"in_content_desktop_height" numeric DEFAULT 250,
  	"in_content_mobile_width" numeric DEFAULT 300,
  	"in_content_mobile_height" numeric DEFAULT 250,
  	"sidebar_enabled" boolean DEFAULT false,
  	"sidebar_desktop_width" numeric DEFAULT 300,
  	"sidebar_desktop_height" numeric DEFAULT 600,
  	"footer_above_enabled" boolean DEFAULT false,
  	"footer_above_desktop_width" numeric DEFAULT 970,
  	"footer_above_desktop_height" numeric DEFAULT 250,
  	"footer_above_mobile_width" numeric DEFAULT 320,
  	"footer_above_mobile_height" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ads_id" integer;
  ALTER TABLE "ads" ADD CONSTRAINT "ads_image_desktop_id_media_id_fk" FOREIGN KEY ("image_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ads" ADD CONSTRAINT "ads_image_mobile_id_media_id_fk" FOREIGN KEY ("image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ads_locales" ADD CONSTRAINT "ads_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ads_image_desktop_idx" ON "ads" USING btree ("image_desktop_id");
  CREATE INDEX "ads_image_mobile_idx" ON "ads" USING btree ("image_mobile_id");
  CREATE INDEX "ads_active_idx" ON "ads" USING btree ("active");
  CREATE INDEX "ads_updated_at_idx" ON "ads" USING btree ("updated_at");
  CREATE INDEX "ads_created_at_idx" ON "ads" USING btree ("created_at");
  CREATE UNIQUE INDEX "ads_locales_locale_parent_id_unique" ON "ads_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ads_locales_parent_id_idx" ON "ads_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ads_fk" FOREIGN KEY ("ads_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_ads_id_idx" ON "payload_locked_documents_rels" USING btree ("ads_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ads" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ads_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ad_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "ads" CASCADE;
  DROP TABLE "ads_locales" CASCADE;
  DROP TABLE "ad_settings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_ads_fk";
  
  DROP INDEX "payload_locked_documents_rels_ads_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ads_id";
  DROP TYPE "public"."enum_ads_placement";
  DROP TYPE "public"."enum_ads_page_scope";`)
}
