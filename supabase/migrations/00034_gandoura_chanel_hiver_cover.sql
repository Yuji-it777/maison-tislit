-- ============================================================================
-- Set Ivory seated photo (gandoura-chanel-hiver-ivoire-2.jpg) as the cover
-- image for Gandoura Chanel d'Hiver and keep all 11 other photos in gallery.
--
-- Run in the Supabase SQL Editor (Dashboard > SQL Editor).
-- Safe to re-run: idempotent UPDATE on slug.
-- ============================================================================

BEGIN;

UPDATE products
SET
  image = '/images/gandoura-chanel-hiver-ivoire-2.jpg',
  gallery = ARRAY[
    '/images/gandoura-chanel-hiver-ivoire-1.jpg',
    '/images/gandoura-chanel-hiver-vert-sauge-1.jpg',
    '/images/gandoura-chanel-hiver-vert-sauge-2.jpg',
    '/images/gandoura-chanel-hiver-blanc-lait-1.jpg',
    '/images/gandoura-chanel-hiver-blanc-lait-2.jpg',
    '/images/gandoura-chanel-hiver-prune-1.jpg',
    '/images/gandoura-chanel-hiver-prune-2.jpg',
    '/images/gandoura-chanel-hiver-noir-1.jpg',
    '/images/gandoura-chanel-hiver-noir-2.jpg',
    '/images/gandoura-chanel-hiver-vert-olive-1.jpg',
    '/images/gandoura-chanel-hiver-vert-olive-2.jpg'
  ],
  colors = ARRAY['Ivoire', 'Vert Sauge', 'Blanc Lait', 'Prune', 'Noir Anthracite', 'Vert Olive']
WHERE slug = 'gandoura-chanel-d-hiver';

COMMIT;
