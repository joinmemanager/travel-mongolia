import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// «Текстийн дунд» баннер бүтэн өргөнтэй (payload/ads.ts, lib/adsConfig.ts): ad_settings-ийн in_content_* нь пиксел биш
// харьцаа болсон (анхдагч 3:1 / 8:5) + ads.show_label («Шошго харуулах», анхдагч false).
// media-д хүрэхгүй: R2 plugin-ийн prefix/_objectkey багана хэвээр (хуурамч R2_* утгаар генерацласан, ads-тай адил).
// Өгөгдөл: хуучин анхдагч 300×250 хэвээр байгаа мөрийг л шинэ харьцаагаар солино (админ өөрчилсөн утгад хүрэхгүй).

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ad_settings" ALTER COLUMN "in_content_desktop_width" SET DEFAULT 3;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_desktop_height" SET DEFAULT 1;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_mobile_width" SET DEFAULT 8;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_mobile_height" SET DEFAULT 5;
  ALTER TABLE "ads" ADD COLUMN "show_label" boolean DEFAULT false;
  UPDATE "ad_settings" SET "in_content_desktop_width" = 3, "in_content_desktop_height" = 1
    WHERE "in_content_desktop_width" = 300 AND "in_content_desktop_height" = 250;
  UPDATE "ad_settings" SET "in_content_mobile_width" = 8, "in_content_mobile_height" = 5
    WHERE "in_content_mobile_width" = 300 AND "in_content_mobile_height" = 250;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ad_settings" ALTER COLUMN "in_content_desktop_width" SET DEFAULT 300;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_desktop_height" SET DEFAULT 250;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_mobile_width" SET DEFAULT 300;
  ALTER TABLE "ad_settings" ALTER COLUMN "in_content_mobile_height" SET DEFAULT 250;
  UPDATE "ad_settings" SET "in_content_desktop_width" = 300, "in_content_desktop_height" = 250
    WHERE "in_content_desktop_width" = 3 AND "in_content_desktop_height" = 1;
  UPDATE "ad_settings" SET "in_content_mobile_width" = 300, "in_content_mobile_height" = 250
    WHERE "in_content_mobile_width" = 8 AND "in_content_mobile_height" = 5;
  ALTER TABLE "ads" DROP COLUMN "show_label";`)
}
