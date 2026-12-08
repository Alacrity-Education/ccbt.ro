import type { Block } from 'payload'
import { sectionBackground } from '@/fields/sectionBackground'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  fields: [
    /**
     * A YouTube link, which is not an upload and so cannot be a media document.
     * Given one, the block renders the player and ignores the upload below.
     */
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'YouTube link',
    },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        condition: (_data, siblingData) => !siblingData?.youtubeUrl,
      },
    },
      sectionBackground,
  ],
}
