-- ============================================================================
-- Fix White Milk (cover) & Taupe image paths, color order, and descriptions
-- on Gandoura Chanel d'Hiver.
--
-- Run in the Supabase SQL Editor (Dashboard > SQL Editor).
-- Safe to re-run: idempotent UPDATE on slug.
-- ============================================================================

BEGIN;

UPDATE products
SET
  image = '/images/gandoura-chanel-hiver-blanc-lait-2.jpg',
  gallery = ARRAY[
    '/images/gandoura-chanel-hiver-blanc-lait-1.jpg',
    '/images/gandoura-chanel-hiver-vert-sauge-1.jpg',
    '/images/gandoura-chanel-hiver-vert-sauge-2.jpg',
    '/images/gandoura-chanel-hiver-taupe-1.jpg',
    '/images/gandoura-chanel-hiver-taupe-2.jpg',
    '/images/gandoura-chanel-hiver-violet-aubergine-1.jpg',
    '/images/gandoura-chanel-hiver-violet-aubergine-2.jpg',
    '/images/gandoura-chanel-hiver-noir-1.jpg',
    '/images/gandoura-chanel-hiver-noir-2.jpg',
    '/images/gandoura-chanel-hiver-vert-olive-1.jpg',
    '/images/gandoura-chanel-hiver-vert-olive-2.jpg'
  ],
  colors = ARRAY['Blanc Lait', 'Vert Sauge', 'Taupe', 'Violet Aubergine', 'Noir Anthracite', 'Vert Olive'],
  description = 'La Gandoura Chanel d’Hiver allie un tissu tweed bouclé texturé, chaud et structuré, à de larges manches à revers satinés contrastants et une sfifa traditionnelle finie à la main.

Sa coupe fluide en taille unique offre une silhouette confortable et élégante, sublimée par une encolure en V boutonnée d’aakad et des fentes latérales discrètes pour une parfaite aisance de mouvement.

Confectionnée avec soin dans notre atelier marocain pour les journées fraîches et les réceptions d’hiver. Proposée en six teintes : blanc lait, vert sauge, taupe, violet aubergine, noir anthracite et vert olive.',
  description_en = 'The Chanel Winter Gandoura pairs warm, textured tweed fabric with wide contrasting satin-finish cuffs and traditional hand-finished sfifa trim.

Its relaxed one-size cut offers an effortless, flattering drape, detailed with a V-neckline adorned with classic aakad buttons and subtle side slits for ease of movement.

Handcrafted in our Moroccan atelier for cosy winter days and festive gatherings. Available in six shades: white milk, sage green, taupe, purple aubergine, charcoal black, and olive green.',
  description_nl = 'De Chanel Winter Gandoura combineert warme, getextureerde tweedstof met wijde contrasterende manchetten met satijnen glans en traditionele handgemaakte sfifa-afwerking.

De soepele pasvorm in one size biedt een comfortabele, elegante valling, afgewerkt met een V-hals met klassieke aakad-knoopjes en subtiele zijsplitten voor optimale bewegingsvrijheid.

Met de hand vervaardigd in ons Marokkaanse atelier voor frisse winterdagen en feestelijke gelegenheden. Verkrijgbaar in zes tinten: melkwit, saliegroen, taupe, paars aubergine, antracietzwart en olijfgroen.'
WHERE slug = 'gandoura-chanel-d-hiver';

COMMIT;
