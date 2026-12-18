ALTER TABLE public.documents DISABLE TRIGGER lock_final_evidence;

DO $$
DECLARE
  _old text := 'Fictional registration evidence inconsistent with declared activity / Pièce fictive incohérente avec activité déclarée.';
  _new text := 'Fictional registration evidence inconsistent with declared activity / Pièce fictive incohérente avec l’activité déclarée.';
  _n integer;
BEGIN
  UPDATE public.documents SET reason = _new
   WHERE id = '16e3a390-252f-4e46-8c26-71d83f4dace3'
     AND merchant_id = '10000000-0000-4000-8000-000000000020'
     AND reason = _old;
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n = 1 THEN
    INSERT INTO public.audit_events(workspace_id, merchant_id, actor_id, actor_name, action, before_data, after_data, rationale)
    VALUES ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000020', NULL, 'System',
      'document.wording_corrected',
      jsonb_build_object('document_id', '16e3a390-252f-4e46-8c26-71d83f4dace3', 'reason', _old),
      jsonb_build_object('document_id', '16e3a390-252f-4e46-8c26-71d83f4dace3', 'reason', _new),
      'Wording correction of the French reason text (article added); document status and decision unchanged. / Correction rédactionnelle du motif en français (article ajouté) ; statut de la pièce et décision inchangés.');
  END IF;
END $$;

ALTER TABLE public.documents ENABLE TRIGGER lock_final_evidence;