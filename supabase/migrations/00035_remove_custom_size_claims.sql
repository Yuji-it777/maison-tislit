-- ============================================================================
-- Remove custom-size / made-to-measure claims from product descriptions.
-- The brand does not offer custom sizing.
--
-- Run in the Supabase SQL Editor (Dashboard > SQL Editor).
-- Safe to re-run: idempotent string replacements guarded on WHERE clauses.
-- ============================================================================

BEGIN;

UPDATE products
SET
  description = REPLACE(
    description,
    'Disponible du S au XL, avec une option sur mesure. Proposée également en bleu royal et indigo.',
    'Disponible du S au XL. Proposée également en bleu royal et indigo.'
  ),
  description_en = REPLACE(
    description_en,
    'Available in sizes S to XL, with a custom size option. Also offered in royal blue and indigo.',
    'Available in sizes S to XL. Also offered in royal blue and indigo.'
  ),
  description_nl = REPLACE(
    description_nl,
    'Verkrijgbaar in maat S t/m XL, met een optie voor maatwerk. Ook beschikbaar in koningsblauw en indigo.',
    'Verkrijgbaar in maat S t/m XL. Ook beschikbaar in koningsblauw en indigo.'
  )
WHERE slug = 'majorelle-blue-gandoura';

COMMIT;
