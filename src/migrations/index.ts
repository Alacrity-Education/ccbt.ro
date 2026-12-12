import * as migration_20260806_132502_initial from './20260806_132502_initial';
import * as migration_20260912_112737_add_brand_plinth_appearance from './20260912_112737_add_brand_plinth_appearance';
import * as migration_20260913_075405_remove_image_content_add_center_content from './20260913_075405_remove_image_content_add_center_content';
import * as migration_20260913_083045_reduce_hero_link_appearances from './20260913_083045_reduce_hero_link_appearances';
import * as migration_20260913_092930 from './20260913_092930';
import * as migration_20260913_094411_rename_cta_highlight_to_base from './20260913_094411_rename_cta_highlight_to_base';
import * as migration_20260914_154015_card_block_title from './20260914_154015_card_block_title';
import * as migration_20260914_160117_mcp_plugin_api_keys from './20260914_160117_mcp_plugin_api_keys';
import * as migration_20260915_094522_hero_object_fit from './20260915_094522_hero_object_fit';
import * as migration_20260916_152042_strip_section_layout_cards_refactor from './20260916_152042_strip_section_layout_cards_refactor';
import * as migration_20261001_151523_show_motif_toggle from './20261001_151523_show_motif_toggle';
import * as migration_20261003_114909_show_dividers_toggle from './20261003_114909_show_dividers_toggle';
import * as migration_20261011_191233_hero_overlay_none_and_post_slides from './20261011_191233_hero_overlay_none_and_post_slides';
import * as migration_20261011_205631_card_variants_flip_youtube_drop_event from './20261011_205631_card_variants_flip_youtube_drop_event';
import * as migration_20261012_064051_form_block_variant from './20261012_064051_form_block_variant';
import * as migration_20261012_085710_form_phone_and_multi_select from './20261012_085710_form_phone_and_multi_select';
import * as migration_20261017_103905_hero_align_cta_dividers_archive_months from './20261017_103905_hero_align_cta_dividers_archive_months';
import * as migration_20261017_104348_archive_cards_drop_starry from './20261017_104348_archive_cards_drop_starry';
import * as migration_20261026_124225_form_slug from './20261026_124225_form_slug';
import * as migration_20261028_145146_publications_block from './20261028_145146_publications_block';
import * as migration_20261126_140845_archive_extra_months from './20261126_140845_archive_extra_months';
import * as migration_20261126_143035_gallery_block from './20261126_143035_gallery_block';
import * as migration_20261208_185700_archive_timeline_style from './20261208_185700_archive_timeline_style';
import * as migration_20261208_214634_archive_drop_extra_months from './20261208_214634_archive_drop_extra_months';
import * as migration_20261212_123028_documents_block from './20261212_123028_documents_block';

export const migrations = [
  {
    up: migration_20260806_132502_initial.up,
    down: migration_20260806_132502_initial.down,
    name: '20260806_132502_initial',
  },
  {
    up: migration_20260912_112737_add_brand_plinth_appearance.up,
    down: migration_20260912_112737_add_brand_plinth_appearance.down,
    name: '20260912_112737_add_brand_plinth_appearance',
  },
  {
    up: migration_20260913_075405_remove_image_content_add_center_content.up,
    down: migration_20260913_075405_remove_image_content_add_center_content.down,
    name: '20260913_075405_remove_image_content_add_center_content',
  },
  {
    up: migration_20260913_083045_reduce_hero_link_appearances.up,
    down: migration_20260913_083045_reduce_hero_link_appearances.down,
    name: '20260913_083045_reduce_hero_link_appearances',
  },
  {
    up: migration_20260913_092930.up,
    down: migration_20260913_092930.down,
    name: '20260913_092930',
  },
  {
    up: migration_20260913_094411_rename_cta_highlight_to_base.up,
    down: migration_20260913_094411_rename_cta_highlight_to_base.down,
    name: '20260913_094411_rename_cta_highlight_to_base',
  },
  {
    up: migration_20260914_154015_card_block_title.up,
    down: migration_20260914_154015_card_block_title.down,
    name: '20260914_154015_card_block_title',
  },
  {
    up: migration_20260914_160117_mcp_plugin_api_keys.up,
    down: migration_20260914_160117_mcp_plugin_api_keys.down,
    name: '20260914_160117_mcp_plugin_api_keys',
  },
  {
    up: migration_20260915_094522_hero_object_fit.up,
    down: migration_20260915_094522_hero_object_fit.down,
    name: '20260915_094522_hero_object_fit',
  },
  {
    up: migration_20260916_152042_strip_section_layout_cards_refactor.up,
    down: migration_20260916_152042_strip_section_layout_cards_refactor.down,
    name: '20260916_152042_strip_section_layout_cards_refactor',
  },
  {
    up: migration_20261001_151523_show_motif_toggle.up,
    down: migration_20261001_151523_show_motif_toggle.down,
    name: '20261001_151523_show_motif_toggle',
  },
  {
    up: migration_20261003_114909_show_dividers_toggle.up,
    down: migration_20261003_114909_show_dividers_toggle.down,
    name: '20261003_114909_show_dividers_toggle',
  },
  {
    up: migration_20261011_191233_hero_overlay_none_and_post_slides.up,
    down: migration_20261011_191233_hero_overlay_none_and_post_slides.down,
    name: '20261011_191233_hero_overlay_none_and_post_slides',
  },
  {
    up: migration_20261011_205631_card_variants_flip_youtube_drop_event.up,
    down: migration_20261011_205631_card_variants_flip_youtube_drop_event.down,
    name: '20261011_205631_card_variants_flip_youtube_drop_event',
  },
  {
    up: migration_20261012_064051_form_block_variant.up,
    down: migration_20261012_064051_form_block_variant.down,
    name: '20261012_064051_form_block_variant',
  },
  {
    up: migration_20261012_085710_form_phone_and_multi_select.up,
    down: migration_20261012_085710_form_phone_and_multi_select.down,
    name: '20261012_085710_form_phone_and_multi_select',
  },
  {
    up: migration_20261017_103905_hero_align_cta_dividers_archive_months.up,
    down: migration_20261017_103905_hero_align_cta_dividers_archive_months.down,
    name: '20261017_103905_hero_align_cta_dividers_archive_months',
  },
  {
    up: migration_20261017_104348_archive_cards_drop_starry.up,
    down: migration_20261017_104348_archive_cards_drop_starry.down,
    name: '20261017_104348_archive_cards_drop_starry',
  },
  {
    up: migration_20261026_124225_form_slug.up,
    down: migration_20261026_124225_form_slug.down,
    name: '20261026_124225_form_slug',
  },
  {
    up: migration_20261028_145146_publications_block.up,
    down: migration_20261028_145146_publications_block.down,
    name: '20261028_145146_publications_block',
  },
  {
    up: migration_20261126_140845_archive_extra_months.up,
    down: migration_20261126_140845_archive_extra_months.down,
    name: '20261126_140845_archive_extra_months',
  },
  {
    up: migration_20261126_143035_gallery_block.up,
    down: migration_20261126_143035_gallery_block.down,
    name: '20261126_143035_gallery_block',
  },
  {
    up: migration_20261208_185700_archive_timeline_style.up,
    down: migration_20261208_185700_archive_timeline_style.down,
    name: '20261208_185700_archive_timeline_style',
  },
  {
    up: migration_20261208_214634_archive_drop_extra_months.up,
    down: migration_20261208_214634_archive_drop_extra_months.down,
    name: '20261208_214634_archive_drop_extra_months',
  },
  {
    up: migration_20261212_123028_documents_block.up,
    down: migration_20261212_123028_documents_block.down,
    name: '20261212_123028_documents_block'
  },
];
