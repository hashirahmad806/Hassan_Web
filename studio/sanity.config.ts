import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { homeTool } from './components/HomeTool'
import { StudioIcon, StudioLogo } from './components/StudioLogo'
import { deskStructure, HIDDEN_TYPES } from './deskStructure'
import { schemaTypes } from './schemas'
import { SITE_URL } from './siteUrl'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'eqhpsuo3'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineConfig({
  name: 'dr-hassan-dental-clinic',
  title: 'Dr. Hassan Dental Surgeon',
  subtitle: 'Website Content',

  projectId,
  dataset,

  icon: StudioIcon,

  studio: {
    components: {
      logo: StudioLogo,
    },
  },

  plugins: [
    structureTool({
      title: 'Content',
      structure: deskStructure,
    }),
    // Query tool for developers; not useful to the doctor
    ...(process.env.NODE_ENV === 'development' ? [visionTool()] : []),
  ],

  // Home comes first so it is the screen the Studio opens on
  tools: (tools) => [homeTool, ...tools],

  document: {
    newDocumentOptions: (options) => options.filter((option) => !HIDDEN_TYPES.includes(option.templateId)),
    productionUrl: async (previous, { document }) => {
      const slug = (document.slug as { current?: string } | undefined)?.current
      return document._type === 'post' && slug ? `${SITE_URL}/journal/${slug}` : previous
    },
  },

  schema: {
    types: schemaTypes,
  },
})
