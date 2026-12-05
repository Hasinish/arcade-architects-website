import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import { schemaTypes } from './schemaTypes';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'qzcb7k4c';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'arcade-architects',
  title: 'Arcade Architects Studio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S, context) =>
        S.list()
          .title('Portfolio Content')
          .items([
            orderableDocumentListDeskItem({
              type: 'project',
              title: 'Projects (Drag to Reorder)',
              S,
              context,
            }),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
