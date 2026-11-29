import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { rezeptSchema } from './lib/schema';

const rezepte = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/rezepte' }),
  schema: rezeptSchema,
});

export const collections = { rezepte };
