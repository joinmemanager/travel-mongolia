import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// «Бидний тухай»-ийн team v2 (payload-report.md §15): group advisor|team|creator → executive|creative (хуучин утгыг
// хөрвүүлнэ: creator → creative, бусад → executive), email, slug (unique) нэмнэ. media-д хүрэхгүй: R2 plugin-ийн
// prefix/_objectkey багана хэвээр (migrate:create-ийг R2_* хоосон орчинд ажиллуулбал тэдгээрийг устгах мөр гардаг —
// хуурамч R2_* утгаар генерацласан).

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team" ALTER COLUMN "group" SET DATA TYPE text;
  ALTER TABLE "team" ALTER COLUMN "group" SET DEFAULT 'executive'::text;
  UPDATE "team" SET "group" = CASE WHEN "group" = 'creator' THEN 'creative' ELSE 'executive' END WHERE "group" IS NOT NULL;
  DROP TYPE "public"."enum_team_group";
  CREATE TYPE "public"."enum_team_group" AS ENUM('executive', 'creative');
  ALTER TABLE "team" ALTER COLUMN "group" SET DEFAULT 'executive'::"public"."enum_team_group";
  ALTER TABLE "team" ALTER COLUMN "group" SET DATA TYPE "public"."enum_team_group" USING "group"::"public"."enum_team_group";
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DATA TYPE text;
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DEFAULT 'executive'::text;
  UPDATE "_team_v" SET "version_group" = CASE WHEN "version_group" = 'creator' THEN 'creative' ELSE 'executive' END WHERE "version_group" IS NOT NULL;
  DROP TYPE "public"."enum__team_v_version_group";
  CREATE TYPE "public"."enum__team_v_version_group" AS ENUM('executive', 'creative');
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DEFAULT 'executive'::"public"."enum__team_v_version_group";
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DATA TYPE "public"."enum__team_v_version_group" USING "version_group"::"public"."enum__team_v_version_group";
  ALTER TABLE "team" ADD COLUMN "email" varchar;
  ALTER TABLE "team" ADD COLUMN "slug" varchar;
  ALTER TABLE "_team_v" ADD COLUMN "version_email" varchar;
  ALTER TABLE "_team_v" ADD COLUMN "version_slug" varchar;
  CREATE UNIQUE INDEX "team_slug_idx" ON "team" USING btree ("slug");
  CREATE INDEX "_team_v_version_version_slug_idx" ON "_team_v" USING btree ("version_slug");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team" ALTER COLUMN "group" SET DATA TYPE text;
  ALTER TABLE "team" ALTER COLUMN "group" SET DEFAULT 'team'::text;
  UPDATE "team" SET "group" = CASE WHEN "group" = 'creative' THEN 'creator' ELSE 'team' END WHERE "group" IS NOT NULL;
  DROP TYPE "public"."enum_team_group";
  CREATE TYPE "public"."enum_team_group" AS ENUM('advisor', 'team', 'creator');
  ALTER TABLE "team" ALTER COLUMN "group" SET DEFAULT 'team'::"public"."enum_team_group";
  ALTER TABLE "team" ALTER COLUMN "group" SET DATA TYPE "public"."enum_team_group" USING "group"::"public"."enum_team_group";
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DATA TYPE text;
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DEFAULT 'team'::text;
  UPDATE "_team_v" SET "version_group" = CASE WHEN "version_group" = 'creative' THEN 'creator' ELSE 'team' END WHERE "version_group" IS NOT NULL;
  DROP TYPE "public"."enum__team_v_version_group";
  CREATE TYPE "public"."enum__team_v_version_group" AS ENUM('advisor', 'team', 'creator');
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DEFAULT 'team'::"public"."enum__team_v_version_group";
  ALTER TABLE "_team_v" ALTER COLUMN "version_group" SET DATA TYPE "public"."enum__team_v_version_group" USING "version_group"::"public"."enum__team_v_version_group";
  DROP INDEX "team_slug_idx";
  DROP INDEX "_team_v_version_version_slug_idx";
  ALTER TABLE "team" DROP COLUMN "email";
  ALTER TABLE "team" DROP COLUMN "slug";
  ALTER TABLE "_team_v" DROP COLUMN "version_email";
  ALTER TABLE "_team_v" DROP COLUMN "version_slug";`)
}
