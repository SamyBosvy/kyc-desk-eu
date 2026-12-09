// French versions of the English text stored in the demo data (audit notes, risk overrides,
// approval conditions, EDD answers). Text the user types on their own desk is shown as typed.
const FR: Record<string, string> = {
  'Event-driven review opened after the suspicious-activity report on ALT-2026-006: risk raised to high, payout hold, enhanced due diligence on the shared owner and the card pattern.': 'Revue déclenchée par la déclaration de soupçon sur ALT-2026-006\u202f: risque relevé à élevé, blocage des reversements, vigilance renforcée sur le bénéficiaire commun et le schéma de cartes.',
  'Company and both owners rescreened against the fictional lists: no match.': 'Société et bénéficiaires filtrés à nouveau sur les listes fictives\u202f: aucune correspondance.',
  'Review memo drafted: payout hold until the owners explain the shared cards and the refunds.': 'Mémo de revue rédigé\u202f: blocage des reversements jusqu’à ce que les bénéficiaires expliquent les cartes communes et les remboursements.',
  'Event-driven review opened after mule-pattern alert ALT-2026-007: risk raised to high, payout hold recommended pending the report validation.': 'Revue déclenchée par l’alerte «\u202fmule\u202f» ALT-2026-007\u202f: risque relevé à élevé, blocage des reversements recommandé dans l’attente de la validation de la déclaration.',
  'Review memo drafted: keep the payout hold and complete enhanced due diligence before deciding on the relationship.': 'Mémo de revue rédigé\u202f: maintenir le blocage des reversements et terminer la vigilance renforcée avant de décider de la relation.',
  'Eight payments from fictional high-risk country ZZ, on the configured synthetic corridor list.': 'Huit paiements en provenance du pays fictif à haut risque ZZ, inscrit sur la liste des corridors configurée.',
  'Three EUR 20,000 receipts followed by EUR 19,000 payouts within 24 hours, repeated within 30 days.': 'Trois encaissements de 20 000 € suivis de reversements de 19 000 € sous 24 h, répétés sur 30 jours.',
  'Independent fictional reviewer, distinct from preparer, verified evidence and confirmed the documented outcome. No automated decision.': 'Un réviseur fictif indépendant, distinct du préparateur, a vérifié les pièces et confirmé la décision documentée. Aucune décision automatisée.',
  'Complete sourced fictional report drafted from 28 linked transactions, case evidence and documented media searches.': 'Projet de déclaration fictif complet et sourcé, rédigé à partir de 28 opérations liées, des pièces du dossier et des recherches presse documentées.',
  'Six refunds/chargebacks against twenty linked payments (30 percent); November rate is 12 percent including ordinary payments.': 'Six remboursements ou impayés pour vingt paiements liés (30 %) ; taux de 12 % en novembre, paiements ordinaires compris.',
  'Fictional identification, ownership, screening, tax and risk evidence recorded; no external registry used.': 'Pièces fictives d’identification, de détention, de filtrage, fiscales et de risque enregistrées ; aucun registre externe consulté.',
  'Submitted to a distinct fictional compliance owner for independent validation.': 'Soumis à un responsable conformité fictif distinct pour validation indépendante.',
  'Six near-threshold payments; separate fictional wholesale invoices explain the pattern; independently closed.': 'Six paiements proches du seuil ; des factures de gros fictives distinctes expliquent le schéma ; clôture indépendante.',
  'Six payments of EUR 9,200–9,700 within a seven-day window; economic explanation requested.': 'Six paiements de 9 200 à 9 700 € sur sept jours ; explication économique demandée.',
  'Eight ZZ-origin payments; identify purpose and supporting synthetic evidence.': 'Huit paiements en provenance de ZZ ; établir leur objet et les justificatifs.',
  'Distinct fictional compliance owner independently verified every section and source. Validated training draft retained; no real report filed.': 'Un responsable conformité fictif distinct a vérifié chaque section et chaque source. Projet de formation validé et conservé ; aucune déclaration réelle transmise.',
  'November volume EUR 289,500 versus EUR 75,000 expected; no seasonal or contractual explanation.': 'Volume de novembre de 289 500 € pour 75 000 € attendus ; aucune explication saisonnière ou contractuelle.',
  'Unexplained synthetic activity escalated for human compliance-owner review; no real filing.': 'Activité fictive inexpliquée escaladée pour revue par un responsable conformité ; aucune déclaration réelle.',
  'Independent second-person review of separate synthetic wholesale invoices confirms the near-threshold payments have a documented economic purpose.': 'La revue indépendante des factures de gros fictives confirme que les paiements proches du seuil ont un objet économique documenté.',
  'Fictional analyst completed evidence review and prepared a sourced recommendation; independent approval requested.': 'L’analyste fictif a terminé la revue des pièces et préparé une recommandation sourcée ; validation indépendante demandée.',
  'November volume EUR 82,000 versus EUR 20,000 expected; seasonal promotion supported by fictional invoices and prior-year profile.': 'Volume de novembre de 82 000 € pour 20 000 € attendus ; promotion saisonnière justifiée par des factures fictives et le profil de l’an dernier.',
  'Three 95 percent payouts within 24 hours over 21 days; commercial rationale remains unsupported.': 'Trois reversements de 95 % sous 24 h sur 21 jours ; la justification commerciale reste non étayée.',
  'Six payments of EUR 9,200–9,700 in under seven days, just below EUR 10,000.': 'Six paiements de 9 200 à 9 700 € en moins de sept jours, juste sous 10 000 €.',
  'Seasonal November spike supported by fictional promotion invoices and prior-year profile; independent second-person closure.': 'Pic saisonnier de novembre justifié par des factures de promotion fictives et le profil de l’an dernier ; clôture par une seconde personne.',
  'Twenty-five cards from five countries in 25 hours; merchant under 90 days; three refunds to unrelated cards.': 'Vingt-cinq cartes de cinq pays en 25 h ; marchand de moins de 90 jours ; trois remboursements vers des cartes sans lien.',
  'Twenty-five unrelated cards from five countries while merchant age was under 90 days; refunds to three cards that never paid.': 'Vingt-cinq cartes sans lien de cinq pays alors que le marchand avait moins de 90 jours ; remboursements vers trois cartes n’ayant jamais payé.',
  'Raised to high after mule-pattern alert ALT-2026-007: same cards and same owner as Ormeclair Services, report awaiting validation.': 'Relevé à élevé après l’alerte « mule » ALT-2026-007 : mêmes cartes et même bénéficiaire qu’Ormeclair Services, déclaration en attente de validation.',
  'Model gives High because of online checkout without face-to-face onboarding. Lowered to Medium: low expected volume (EUR 20,000/month), single local beneficial owner, website and supplier invoices verified.': 'Le modèle donne Élevé à cause du paiement en ligne sans entrée en relation en face à face. Abaissé à Moyen : faible volume attendu (20 000 €/mois), un seul bénéficiaire local, site et factures fournisseurs vérifiés.',
  'Raised to high after the suspicious-activity report on ALT-2026-006: mule pattern, refunds to unrelated cards, owner shared with Fernquay Studio.': 'Relevé à élevé après la déclaration de soupçon sur ALT-2026-006 : schéma de mules, remboursements vers des cartes sans lien, bénéficiaire commun avec Fernquay Studio.',
  'No card-not-present payments from outside the EEA; quarterly volume review': 'Aucun paiement à distance depuis l’extérieur de l’EEE ; revue trimestrielle des volumes',
  'Strategy consulting for regional public bodies and SMEs; card and invoice payments from about 40 business clients a month.': 'Conseil en stratégie pour des collectivités et des PME ; paiements par carte et sur facture d’environ 40 clients professionnels par mois.',
  'Ines Rivarelle: 15 years of salaried consulting work and the 2019 sale of a minority stake in a training firm (deed of sale on file).': 'Ines Rivarelle : 15 ans de conseil salarié et la cession en 2019 d’une participation minoritaire dans un organisme de formation (acte de cession au dossier).',
  'Clients in France and Belgium; invoices of EUR 2,000-12,000; about EUR 65,000 a month; no cash.': 'Clients en France et en Belgique ; factures de 2 000 à 12 000 € ; environ 65 000 € par mois ; pas d’espèces.',
  'Searched name + "fraude", "corruption", "enquête" in French and English press and court databases: no adverse result.': 'Recherche du nom + « fraude », « corruption », « enquête » dans la presse et les bases judiciaires en français et en anglais : aucun résultat négatif.',
  'Domestic PEP: municipal councillor in a fictional town since 2020, current mandate ends 2026. No role in public procurement.': 'PPE nationale : conseillère municipale d’une ville fictive depuis 2020, mandat en cours jusqu’en 2026. Aucun rôle dans les marchés publics.',
  'Mandate allowance is modest; business funded from personal savings documented by 24 months of bank statements. Senior management approval requested.': 'Indemnité de mandat modeste ; activité financée par une épargne personnelle justifiée par 24 mois de relevés. Accord de la direction demandé.',
  'Boutique hotel with restaurant; card-present and online booking payments.': 'Hôtel de charme avec restaurant ; paiements par carte sur place et réservations en ligne.',
  'Luna Cedrava inherited the property in 2018 (notarial deed requested, not yet received).': 'Luna Cedrava a hérité du bien en 2018 (acte notarié demandé, pas encore reçu).',
  'Guests from the EU and UK; average stay EUR 450; seasonal peak June-September.': 'Clientèle de l’UE et du Royaume-Uni ; séjour moyen de 450 € ; pic saisonnier de juin à septembre.',
  'Domestic PEP: regional tourism board member since 2021.': 'PPE nationale : membre du comité régional du tourisme depuis 2021.',
  'Wholesale logistics for packaging materials; B2B card and transfer payments.': 'Logistique de gros pour emballages ; paiements professionnels par carte et virement.',
  'Femke Mosselijn founded the group in 2004; dividends over 20 years. Joost Lunewald: former managing director, shares bought in 2015.': 'Femke Mosselijn a fondé le groupe en 2004 ; dividendes sur 20 ans. Joost Lunewald : ancien directeur général, parts achetées en 2015.',
  'About 120 business customers in NL, BE and DE; tickets of EUR 1,000-8,000; EUR 200,000 a month.': 'Environ 120 clients professionnels aux Pays-Bas, en Belgique et en Allemagne ; paniers de 1 000 à 8 000 € ; 200 000 € par mois.',
  'No adverse media on the company, the Irish holding or either owner (Dutch, English sources).': 'Aucune information négative sur la société, la holding irlandaise ou les bénéficiaires (sources néerlandaises et anglaises).',
  'Irish holding used for EU warehousing contracts since 2017; control traced to Femke Mosselijn. Bank statement of the holding still to verify.': 'Holding irlandaise utilisée pour des contrats d’entreposage dans l’UE depuis 2017 ; contrôle remonté jusqu’à Femke Mosselijn. Relevé bancaire de la holding encore à vérifier.',
  'Second-hand goods market stalls and an online shop; mostly card-present payments.': 'Stands de marché d’occasion et boutique en ligne ; surtout des paiements par carte sur place.',
  'Local buyers; small tickets of EUR 20-300; high share of payments under EUR 50.': 'Acheteurs locaux ; petits paniers de 20 à 300 € ; forte part de paiements sous 50 €.',
  'MCC 5933 (pawn and second-hand): sourcing records and register of purchases requested.': 'MCC 5933 (prêt sur gage et occasion) : justificatifs d’approvisionnement et registre des achats demandés.',
  'Antiques and second-hand goods; online sales.': 'Antiquités et objets d’occasion ; ventes en ligne.',
  'Owners could not explain the EUR 180,000 contributed at start-up; no supporting documents provided.': 'Les associés n’ont pas pu expliquer les 180 000 € apportés au démarrage ; aucun justificatif fourni.',
  'Start-up funds arrived from three unrelated third-party accounts; explanation refused.': 'Les fonds de démarrage proviennent de trois comptes de tiers sans lien ; explication refusée.',
  'Search found a 2025 article on a fictional stolen-goods investigation naming a related company.': 'La recherche a trouvé un article de 2025 sur une enquête fictive pour recel citant une société liée.',
};

/**
 * Demo text in the interface language: a known French version, the matching half of an "English / Français" note,
 * or the text as stored.
 */
export function localText(text: string | null | undefined, language: string): string {
  const v = (text ?? '').trim();
  const parts = v.split(' / ');
  if (parts.length === 2 && parts[0] && parts[1]) return language === 'fr' ? parts[1] : parts[0];
  if (language === 'fr' && FR[v]) return FR[v]!;
  return v;
}
