import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_culture_article_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__culture_article_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_destination_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__destination_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_heritage_place_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__heritage_place_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_history_article_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__history_article_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_place_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__place_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_province_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__province_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum_soum_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TYPE "public"."enum__soum_v_version_youtube_aspect" AS ENUM('auto', 'landscape', 'portrait');
  CREATE TABLE "culture_article_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_culture_article_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "destination_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_destination_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "heritage_place_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_heritage_place_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "history_article_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_history_article_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "place_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_place_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "province_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_province_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "soum_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar
  );
  
  CREATE TABLE "_soum_v_version_audio_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start" numeric,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "audio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"prefix" varchar DEFAULT 'audio',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "culture_article_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "culture_article_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "culture_article_locales" ADD COLUMN "youtube_aspect" "enum_culture_article_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "culture_article_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "culture_article_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_culture_article_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_culture_article_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_culture_article_v_locales" ADD COLUMN "version_youtube_aspect" "enum__culture_article_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_culture_article_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_culture_article_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "destination_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "destination_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "destination_locales" ADD COLUMN "youtube_aspect" "enum_destination_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "destination_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "destination_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_destination_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_destination_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_destination_v_locales" ADD COLUMN "version_youtube_aspect" "enum__destination_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_destination_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_destination_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "heritage_place_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "heritage_place_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "heritage_place_locales" ADD COLUMN "youtube_aspect" "enum_heritage_place_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "heritage_place_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "heritage_place_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_heritage_place_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_heritage_place_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_heritage_place_v_locales" ADD COLUMN "version_youtube_aspect" "enum__heritage_place_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_heritage_place_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_heritage_place_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "history_article_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "history_article_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "history_article_locales" ADD COLUMN "youtube_aspect" "enum_history_article_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "history_article_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "history_article_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_history_article_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_history_article_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_history_article_v_locales" ADD COLUMN "version_youtube_aspect" "enum__history_article_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_history_article_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_history_article_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "place_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "place_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "place_locales" ADD COLUMN "youtube_aspect" "enum_place_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "place_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "place_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_place_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_place_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_place_v_locales" ADD COLUMN "version_youtube_aspect" "enum__place_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_place_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_place_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "province_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "province_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "province_locales" ADD COLUMN "youtube_aspect" "enum_province_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "province_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "province_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_province_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_province_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_province_v_locales" ADD COLUMN "version_youtube_aspect" "enum__province_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_province_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_province_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "soum_locales" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "soum_locales" ADD COLUMN "youtube_duration" numeric;
  ALTER TABLE "soum_locales" ADD COLUMN "youtube_aspect" "enum_soum_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "soum_locales" ADD COLUMN "audio_file_id" integer;
  ALTER TABLE "soum_locales" ADD COLUMN "audio_duration" numeric;
  ALTER TABLE "_soum_v_locales" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_soum_v_locales" ADD COLUMN "version_youtube_duration" numeric;
  ALTER TABLE "_soum_v_locales" ADD COLUMN "version_youtube_aspect" "enum__soum_v_version_youtube_aspect" DEFAULT 'auto';
  ALTER TABLE "_soum_v_locales" ADD COLUMN "version_audio_file_id" integer;
  ALTER TABLE "_soum_v_locales" ADD COLUMN "version_audio_duration" numeric;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "audio_id" integer;
  ALTER TABLE "culture_article_audio_chapters" ADD CONSTRAINT "culture_article_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."culture_article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_culture_article_v_version_audio_chapters" ADD CONSTRAINT "_culture_article_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_culture_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destination_audio_chapters" ADD CONSTRAINT "destination_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destination"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destination_v_version_audio_chapters" ADD CONSTRAINT "_destination_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destination_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "heritage_place_audio_chapters" ADD CONSTRAINT "heritage_place_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."heritage_place"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_heritage_place_v_version_audio_chapters" ADD CONSTRAINT "_heritage_place_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_heritage_place_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "history_article_audio_chapters" ADD CONSTRAINT "history_article_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."history_article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_history_article_v_version_audio_chapters" ADD CONSTRAINT "_history_article_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_history_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "place_audio_chapters" ADD CONSTRAINT "place_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."place"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_place_v_version_audio_chapters" ADD CONSTRAINT "_place_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_place_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "province_audio_chapters" ADD CONSTRAINT "province_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."province"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_province_v_version_audio_chapters" ADD CONSTRAINT "_province_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_province_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "soum_audio_chapters" ADD CONSTRAINT "soum_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."soum"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_soum_v_version_audio_chapters" ADD CONSTRAINT "_soum_v_version_audio_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_soum_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "culture_article_audio_chapters_order_idx" ON "culture_article_audio_chapters" USING btree ("_order");
  CREATE INDEX "culture_article_audio_chapters_parent_id_idx" ON "culture_article_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "culture_article_audio_chapters_locale_idx" ON "culture_article_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_culture_article_v_version_audio_chapters_order_idx" ON "_culture_article_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_culture_article_v_version_audio_chapters_parent_id_idx" ON "_culture_article_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_culture_article_v_version_audio_chapters_locale_idx" ON "_culture_article_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "destination_audio_chapters_order_idx" ON "destination_audio_chapters" USING btree ("_order");
  CREATE INDEX "destination_audio_chapters_parent_id_idx" ON "destination_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "destination_audio_chapters_locale_idx" ON "destination_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_destination_v_version_audio_chapters_order_idx" ON "_destination_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_destination_v_version_audio_chapters_parent_id_idx" ON "_destination_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_destination_v_version_audio_chapters_locale_idx" ON "_destination_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "heritage_place_audio_chapters_order_idx" ON "heritage_place_audio_chapters" USING btree ("_order");
  CREATE INDEX "heritage_place_audio_chapters_parent_id_idx" ON "heritage_place_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "heritage_place_audio_chapters_locale_idx" ON "heritage_place_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_heritage_place_v_version_audio_chapters_order_idx" ON "_heritage_place_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_heritage_place_v_version_audio_chapters_parent_id_idx" ON "_heritage_place_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_heritage_place_v_version_audio_chapters_locale_idx" ON "_heritage_place_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "history_article_audio_chapters_order_idx" ON "history_article_audio_chapters" USING btree ("_order");
  CREATE INDEX "history_article_audio_chapters_parent_id_idx" ON "history_article_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "history_article_audio_chapters_locale_idx" ON "history_article_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_history_article_v_version_audio_chapters_order_idx" ON "_history_article_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_history_article_v_version_audio_chapters_parent_id_idx" ON "_history_article_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_history_article_v_version_audio_chapters_locale_idx" ON "_history_article_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "place_audio_chapters_order_idx" ON "place_audio_chapters" USING btree ("_order");
  CREATE INDEX "place_audio_chapters_parent_id_idx" ON "place_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "place_audio_chapters_locale_idx" ON "place_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_place_v_version_audio_chapters_order_idx" ON "_place_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_place_v_version_audio_chapters_parent_id_idx" ON "_place_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_place_v_version_audio_chapters_locale_idx" ON "_place_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "province_audio_chapters_order_idx" ON "province_audio_chapters" USING btree ("_order");
  CREATE INDEX "province_audio_chapters_parent_id_idx" ON "province_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "province_audio_chapters_locale_idx" ON "province_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_province_v_version_audio_chapters_order_idx" ON "_province_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_province_v_version_audio_chapters_parent_id_idx" ON "_province_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_province_v_version_audio_chapters_locale_idx" ON "_province_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "soum_audio_chapters_order_idx" ON "soum_audio_chapters" USING btree ("_order");
  CREATE INDEX "soum_audio_chapters_parent_id_idx" ON "soum_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "soum_audio_chapters_locale_idx" ON "soum_audio_chapters" USING btree ("_locale");
  CREATE INDEX "_soum_v_version_audio_chapters_order_idx" ON "_soum_v_version_audio_chapters" USING btree ("_order");
  CREATE INDEX "_soum_v_version_audio_chapters_parent_id_idx" ON "_soum_v_version_audio_chapters" USING btree ("_parent_id");
  CREATE INDEX "_soum_v_version_audio_chapters_locale_idx" ON "_soum_v_version_audio_chapters" USING btree ("_locale");
  CREATE INDEX "audio_updated_at_idx" ON "audio" USING btree ("updated_at");
  CREATE INDEX "audio_created_at_idx" ON "audio" USING btree ("created_at");
  CREATE UNIQUE INDEX "audio_filename_idx" ON "audio" USING btree ("filename");
  ALTER TABLE "culture_article_locales" ADD CONSTRAINT "culture_article_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_culture_article_v_locales" ADD CONSTRAINT "_culture_article_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "destination_locales" ADD CONSTRAINT "destination_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_destination_v_locales" ADD CONSTRAINT "_destination_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "heritage_place_locales" ADD CONSTRAINT "heritage_place_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_heritage_place_v_locales" ADD CONSTRAINT "_heritage_place_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "history_article_locales" ADD CONSTRAINT "history_article_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_history_article_v_locales" ADD CONSTRAINT "_history_article_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "place_locales" ADD CONSTRAINT "place_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_place_v_locales" ADD CONSTRAINT "_place_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "province_locales" ADD CONSTRAINT "province_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_province_v_locales" ADD CONSTRAINT "_province_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "soum_locales" ADD CONSTRAINT "soum_locales_audio_file_id_audio_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_soum_v_locales" ADD CONSTRAINT "_soum_v_locales_version_audio_file_id_audio_id_fk" FOREIGN KEY ("version_audio_file_id") REFERENCES "public"."audio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audio_fk" FOREIGN KEY ("audio_id") REFERENCES "public"."audio"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "culture_article_audio_file_idx" ON "culture_article_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_culture_article_v_version_version_audio_file_idx" ON "_culture_article_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "destination_audio_file_idx" ON "destination_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_destination_v_version_version_audio_file_idx" ON "_destination_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "heritage_place_audio_file_idx" ON "heritage_place_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_heritage_place_v_version_version_audio_file_idx" ON "_heritage_place_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "history_article_audio_file_idx" ON "history_article_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_history_article_v_version_version_audio_file_idx" ON "_history_article_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "place_audio_file_idx" ON "place_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_place_v_version_version_audio_file_idx" ON "_place_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "province_audio_file_idx" ON "province_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_province_v_version_version_audio_file_idx" ON "_province_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "soum_audio_file_idx" ON "soum_locales" USING btree ("audio_file_id","_locale");
  CREATE INDEX "_soum_v_version_version_audio_file_idx" ON "_soum_v_locales" USING btree ("version_audio_file_id","_locale");
  CREATE INDEX "payload_locked_documents_rels_audio_id_idx" ON "payload_locked_documents_rels" USING btree ("audio_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "culture_article_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_culture_article_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "destination_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_destination_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "heritage_place_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_heritage_place_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "history_article_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_history_article_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "place_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_place_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "province_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_province_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "soum_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_soum_v_version_audio_chapters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "audio" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "culture_article_audio_chapters" CASCADE;
  DROP TABLE "_culture_article_v_version_audio_chapters" CASCADE;
  DROP TABLE "destination_audio_chapters" CASCADE;
  DROP TABLE "_destination_v_version_audio_chapters" CASCADE;
  DROP TABLE "heritage_place_audio_chapters" CASCADE;
  DROP TABLE "_heritage_place_v_version_audio_chapters" CASCADE;
  DROP TABLE "history_article_audio_chapters" CASCADE;
  DROP TABLE "_history_article_v_version_audio_chapters" CASCADE;
  DROP TABLE "place_audio_chapters" CASCADE;
  DROP TABLE "_place_v_version_audio_chapters" CASCADE;
  DROP TABLE "province_audio_chapters" CASCADE;
  DROP TABLE "_province_v_version_audio_chapters" CASCADE;
  DROP TABLE "soum_audio_chapters" CASCADE;
  DROP TABLE "_soum_v_version_audio_chapters" CASCADE;
  DROP TABLE "audio" CASCADE;
  ALTER TABLE "culture_article_locales" DROP CONSTRAINT IF EXISTS "culture_article_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_culture_article_v_locales" DROP CONSTRAINT IF EXISTS "_culture_article_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "destination_locales" DROP CONSTRAINT IF EXISTS "destination_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_destination_v_locales" DROP CONSTRAINT IF EXISTS "_destination_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "heritage_place_locales" DROP CONSTRAINT IF EXISTS "heritage_place_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_heritage_place_v_locales" DROP CONSTRAINT IF EXISTS "_heritage_place_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "history_article_locales" DROP CONSTRAINT IF EXISTS "history_article_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_history_article_v_locales" DROP CONSTRAINT IF EXISTS "_history_article_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "place_locales" DROP CONSTRAINT IF EXISTS "place_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_place_v_locales" DROP CONSTRAINT IF EXISTS "_place_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "province_locales" DROP CONSTRAINT IF EXISTS "province_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_province_v_locales" DROP CONSTRAINT IF EXISTS "_province_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "soum_locales" DROP CONSTRAINT IF EXISTS "soum_locales_audio_file_id_audio_id_fk";
  
  ALTER TABLE "_soum_v_locales" DROP CONSTRAINT IF EXISTS "_soum_v_locales_version_audio_file_id_audio_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_audio_fk";
  
  DROP INDEX "culture_article_audio_file_idx";
  DROP INDEX "_culture_article_v_version_version_audio_file_idx";
  DROP INDEX "destination_audio_file_idx";
  DROP INDEX "_destination_v_version_version_audio_file_idx";
  DROP INDEX "heritage_place_audio_file_idx";
  DROP INDEX "_heritage_place_v_version_version_audio_file_idx";
  DROP INDEX "history_article_audio_file_idx";
  DROP INDEX "_history_article_v_version_version_audio_file_idx";
  DROP INDEX "place_audio_file_idx";
  DROP INDEX "_place_v_version_version_audio_file_idx";
  DROP INDEX "province_audio_file_idx";
  DROP INDEX "_province_v_version_version_audio_file_idx";
  DROP INDEX "soum_audio_file_idx";
  DROP INDEX "_soum_v_version_version_audio_file_idx";
  DROP INDEX "payload_locked_documents_rels_audio_id_idx";
  ALTER TABLE "culture_article_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "culture_article_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "culture_article_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "culture_article_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "culture_article_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_culture_article_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_culture_article_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_culture_article_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_culture_article_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_culture_article_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "destination_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "destination_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "destination_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "destination_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "destination_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_destination_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_destination_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_destination_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_destination_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_destination_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "heritage_place_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "heritage_place_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "heritage_place_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "heritage_place_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "heritage_place_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_heritage_place_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_heritage_place_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_heritage_place_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_heritage_place_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_heritage_place_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "history_article_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "history_article_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "history_article_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "history_article_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "history_article_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_history_article_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_history_article_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_history_article_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_history_article_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_history_article_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "place_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "place_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "place_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "place_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "place_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_place_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_place_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_place_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_place_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_place_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "province_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "province_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "province_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "province_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "province_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_province_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_province_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_province_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_province_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_province_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "soum_locales" DROP COLUMN "youtube_url";
  ALTER TABLE "soum_locales" DROP COLUMN "youtube_duration";
  ALTER TABLE "soum_locales" DROP COLUMN "youtube_aspect";
  ALTER TABLE "soum_locales" DROP COLUMN "audio_file_id";
  ALTER TABLE "soum_locales" DROP COLUMN "audio_duration";
  ALTER TABLE "_soum_v_locales" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_soum_v_locales" DROP COLUMN "version_youtube_duration";
  ALTER TABLE "_soum_v_locales" DROP COLUMN "version_youtube_aspect";
  ALTER TABLE "_soum_v_locales" DROP COLUMN "version_audio_file_id";
  ALTER TABLE "_soum_v_locales" DROP COLUMN "version_audio_duration";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "audio_id";
  DROP TYPE "public"."enum_culture_article_youtube_aspect";
  DROP TYPE "public"."enum__culture_article_v_version_youtube_aspect";
  DROP TYPE "public"."enum_destination_youtube_aspect";
  DROP TYPE "public"."enum__destination_v_version_youtube_aspect";
  DROP TYPE "public"."enum_heritage_place_youtube_aspect";
  DROP TYPE "public"."enum__heritage_place_v_version_youtube_aspect";
  DROP TYPE "public"."enum_history_article_youtube_aspect";
  DROP TYPE "public"."enum__history_article_v_version_youtube_aspect";
  DROP TYPE "public"."enum_place_youtube_aspect";
  DROP TYPE "public"."enum__place_v_version_youtube_aspect";
  DROP TYPE "public"."enum_province_youtube_aspect";
  DROP TYPE "public"."enum__province_v_version_youtube_aspect";
  DROP TYPE "public"."enum_soum_youtube_aspect";
  DROP TYPE "public"."enum__soum_v_version_youtube_aspect";`)
}
