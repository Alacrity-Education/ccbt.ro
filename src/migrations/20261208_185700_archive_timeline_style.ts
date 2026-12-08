import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_archive_divider_top_pattern" AS ENUM('a', 'b', 'c', 'd');
  CREATE TYPE "public"."enum_pages_blocks_archive_divider_top_bars" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum_pages_blocks_archive_divider_top_accent" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum_pages_blocks_archive_divider_bottom_pattern" AS ENUM('a', 'b', 'c', 'd');
  CREATE TYPE "public"."enum_pages_blocks_archive_divider_bottom_bars" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum_pages_blocks_archive_divider_bottom_accent" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_top_pattern" AS ENUM('a', 'b', 'c', 'd');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_top_bars" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_top_accent" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_pattern" AS ENUM('a', 'b', 'c', 'd');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_bars" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  CREATE TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_accent" AS ENUM('default', 'purple', 'coral', 'cyan', 'green');
  ALTER TYPE "public"."enum_pages_blocks_archive_style" ADD VALUE 'timeline';
  ALTER TYPE "public"."enum__pages_v_blocks_archive_style" ADD VALUE 'timeline';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "timeline_link_page_id" integer;
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "timeline_link_label" varchar DEFAULT 'Descoperă mai multe';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "show_dividers" boolean DEFAULT true;
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_top_pattern" "enum_pages_blocks_archive_divider_top_pattern" DEFAULT 'a';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_top_bars" "enum_pages_blocks_archive_divider_top_bars" DEFAULT 'default';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_top_accent" "enum_pages_blocks_archive_divider_top_accent" DEFAULT 'default';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_bottom_pattern" "enum_pages_blocks_archive_divider_bottom_pattern" DEFAULT 'a';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_bottom_bars" "enum_pages_blocks_archive_divider_bottom_bars" DEFAULT 'default';
  ALTER TABLE "pages_blocks_archive" ADD COLUMN "divider_bottom_accent" "enum_pages_blocks_archive_divider_bottom_accent" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "timeline_link_page_id" integer;
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "timeline_link_label" varchar DEFAULT 'Descoperă mai multe';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "show_dividers" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_top_pattern" "enum__pages_v_blocks_archive_divider_top_pattern" DEFAULT 'a';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_top_bars" "enum__pages_v_blocks_archive_divider_top_bars" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_top_accent" "enum__pages_v_blocks_archive_divider_top_accent" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_bottom_pattern" "enum__pages_v_blocks_archive_divider_bottom_pattern" DEFAULT 'a';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_bottom_bars" "enum__pages_v_blocks_archive_divider_bottom_bars" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_archive" ADD COLUMN "divider_bottom_accent" "enum__pages_v_blocks_archive_divider_bottom_accent" DEFAULT 'default';
  ALTER TABLE "pages_blocks_archive" ADD CONSTRAINT "pages_blocks_archive_timeline_link_page_id_pages_id_fk" FOREIGN KEY ("timeline_link_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_archive" ADD CONSTRAINT "_pages_v_blocks_archive_timeline_link_page_id_pages_id_fk" FOREIGN KEY ("timeline_link_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_archive_timeline_link_page_idx" ON "pages_blocks_archive" USING btree ("timeline_link_page_id");
  CREATE INDEX "_pages_v_blocks_archive_timeline_link_page_idx" ON "_pages_v_blocks_archive" USING btree ("timeline_link_page_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_archive" DROP CONSTRAINT "pages_blocks_archive_timeline_link_page_id_pages_id_fk";
  
  ALTER TABLE "_pages_v_blocks_archive" DROP CONSTRAINT "_pages_v_blocks_archive_timeline_link_page_id_pages_id_fk";
  
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "style" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "style" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum_pages_blocks_archive_style";
  CREATE TYPE "public"."enum_pages_blocks_archive_style" AS ENUM('text', 'cards');
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "style" SET DEFAULT 'text'::"public"."enum_pages_blocks_archive_style";
  ALTER TABLE "pages_blocks_archive" ALTER COLUMN "style" SET DATA TYPE "public"."enum_pages_blocks_archive_style" USING "style"::"public"."enum_pages_blocks_archive_style";
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "style" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "style" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum__pages_v_blocks_archive_style";
  CREATE TYPE "public"."enum__pages_v_blocks_archive_style" AS ENUM('text', 'cards');
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "style" SET DEFAULT 'text'::"public"."enum__pages_v_blocks_archive_style";
  ALTER TABLE "_pages_v_blocks_archive" ALTER COLUMN "style" SET DATA TYPE "public"."enum__pages_v_blocks_archive_style" USING "style"::"public"."enum__pages_v_blocks_archive_style";
  DROP INDEX "pages_blocks_archive_timeline_link_page_idx";
  DROP INDEX "_pages_v_blocks_archive_timeline_link_page_idx";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "timeline_link_page_id";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "timeline_link_label";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "show_dividers";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_top_pattern";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_top_bars";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_top_accent";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_bottom_pattern";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_bottom_bars";
  ALTER TABLE "pages_blocks_archive" DROP COLUMN "divider_bottom_accent";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "timeline_link_page_id";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "timeline_link_label";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "show_dividers";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_top_pattern";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_top_bars";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_top_accent";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_bottom_pattern";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_bottom_bars";
  ALTER TABLE "_pages_v_blocks_archive" DROP COLUMN "divider_bottom_accent";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_top_pattern";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_top_bars";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_top_accent";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_bottom_pattern";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_bottom_bars";
  DROP TYPE "public"."enum_pages_blocks_archive_divider_bottom_accent";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_top_pattern";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_top_bars";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_top_accent";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_pattern";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_bars";
  DROP TYPE "public"."enum__pages_v_blocks_archive_divider_bottom_accent";`)
}
