import { visionTool } from '@sanity/vision'
import { defineConfig, defineLocaleResourceBundle } from 'sanity'
import { structureTool } from 'sanity/structure'
import { homeTool } from './components/HomeTool'
import { UnpublishedNotice } from './components/UnpublishedNotice'
import { StudioIcon, StudioLogo } from './components/StudioLogo'
import { deskStructure, HIDDEN_TYPES, SINGLE_TYPES } from './deskStructure'
import { editWebsiteTool } from './editWebsite'
import { schemaTypes } from './schemas'
import { SITE_URL } from './siteUrl'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'eqhpsuo3'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineConfig({
  name: 'dr-hassan-dental-clinic',
  title: 'Dr. Hassan',
  subtitle: 'Website Content',

  projectId,
  dataset,

  icon: StudioIcon,

  i18n: {
    bundles: [
      // Only lists with several kinds of item use this button, which here means the added sections
      defineLocaleResourceBundle({
        locale: 'en-US',
        namespace: 'studio',
        resources: { 'inputs.array.action.add-item-select-type': 'Add a section' },
      }),
    ],
  },

  form: { components: { input: UnpublishedNotice } },

  studio: {
    components: {
      logo: StudioLogo,
    },
  },

  plugins: [
    editWebsiteTool,
    structureTool({
      title: 'All content',
      structure: deskStructure,
    }),
    // Query tool for developers; not useful to the doctor
    ...(process.env.NODE_ENV === 'development' ? [visionTool()] : []),
  ],

  // Team features that one person does not need
  tasks: { enabled: false },
  releases: { enabled: false },
  scheduledPublishing: { enabled: false },

  // Home comes first so it is the screen the Studio opens on
  tools: (tools) => [homeTool, ...tools],

  document: {
    comments: { enabled: false },
    newDocumentOptions: (options) => options.filter((option) => ![...HIDDEN_TYPES, ...SINGLE_TYPES].includes(option.templateId)),
    actions: (actions, { schemaType }) =>
      SINGLE_TYPES.includes(schemaType)
        ? actions.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : actions,
    productionUrl: async (previous, { document }) => {
      const slug = (document.slug as { current?: string } | undefined)?.current
      return document._type === 'post' && slug ? `${SITE_URL}/journal/${slug}` : previous
    },
  },

  schema: {
    types: schemaTypes,
  },
})
