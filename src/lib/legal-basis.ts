/** Legal basis per control. Training references: always check the current text on Légifrance / EUR-Lex. */
export type LegalTopic = 'documents' | 'ownership' | 'screening' | 'diligence' | 'tax' | 'risk' | 'memo' | 'monitoring' | 'report';
export type LegalRef = { source: 'fr' | 'eu' | 'intl'; text: string; url: string };

const CMF = 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072026';
const CGI = 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069577';
const AMLD = 'https://eur-lex.europa.eu/eli/dir/2015/849/oj';
const DAC2 = 'https://eur-lex.europa.eu/eli/dir/2014/107/oj';
const FATF = 'https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Fatf-recommendations.html';

export const LEGAL_BASIS: Record<LegalTopic, LegalRef[]> = {
  documents: [
    { source: 'fr', text: 'CMF art. L. 561-5 and R. 561-5: identify and verify the client and beneficial owner', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 13: customer due diligence measures', url: AMLD },
    { source: 'intl', text: 'FATF Recommendation 10: customer due diligence', url: FATF },
  ],
  ownership: [
    { source: 'fr', text: 'CMF art. L. 561-2-2 and R. 561-1: beneficial owner, more than 25% of capital or votes, or control', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 3(6) and 13(1)(b)', url: AMLD },
    { source: 'intl', text: 'FATF Recommendations 10 and 24: transparency of legal persons', url: FATF },
  ],
  screening: [
    { source: 'fr', text: 'CMF art. L. 561-10 1° and R. 561-18: politically exposed persons', url: CMF },
    { source: 'fr', text: 'CMF art. L. 562-1 and following: asset freezing (sanctions)', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, arts. 20 to 23: PEPs', url: AMLD },
    { source: 'intl', text: 'FATF Recommendations 6 and 12: targeted sanctions, PEPs', url: FATF },
  ],
  diligence: [
    { source: 'fr', text: 'CMF art. L. 561-10: enhanced due diligence', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 18: enhanced due diligence', url: AMLD },
    { source: 'intl', text: 'FATF Recommendations 1 and 10: risk-based approach', url: FATF },
  ],
  tax: [
    { source: 'fr', text: 'CGI art. 1649 AC: due diligence and reporting on financial accounts (CRS / FATCA)', url: CGI },
    { source: 'eu', text: 'Directive 2014/107/EU (DAC2): automatic exchange of financial account information', url: DAC2 },
  ],
  risk: [
    { source: 'fr', text: 'CMF art. L. 561-4-1: risk classification', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 8: risk assessment', url: AMLD },
    { source: 'intl', text: 'FATF Recommendation 1: risk-based approach', url: FATF },
  ],
  memo: [
    { source: 'fr', text: 'CMF art. L. 561-12: keep CDD records for five years', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 40: record retention', url: AMLD },
    { source: 'intl', text: 'FATF Recommendation 11: record keeping', url: FATF },
  ],
  monitoring: [
    { source: 'fr', text: 'CMF art. L. 561-6: ongoing due diligence; L. 561-10-2: enhanced review of unusual transactions', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, art. 13(1)(d): ongoing monitoring', url: AMLD },
    { source: 'intl', text: 'FATF Recommendations 10 and 20', url: FATF },
  ],
  report: [
    { source: 'fr', text: 'CMF art. L. 561-15: suspicious activity report to Tracfin; L. 561-18: the report is confidential', url: CMF },
    { source: 'eu', text: 'Directive (EU) 2015/849, arts. 33 and 39: reporting, no tipping-off', url: AMLD },
    { source: 'intl', text: 'FATF Recommendations 20 and 21', url: FATF },
  ],
};

export const LEGAL_BASIS_FR: Record<LegalTopic, string[]> = {
  documents: ['CMF art. L. 561-5 et R. 561-5 : identification et vérification du client et du bénéficiaire effectif', 'Directive (UE) 2015/849, art. 13 : mesures de vigilance', 'Recommandation 10 du GAFI : vigilance relative à la clientèle'],
  ownership: ['CMF art. L. 561-2-2 et R. 561-1 : bénéficiaire effectif, plus de 25 % du capital ou des droits de vote, ou contrôle', 'Directive (UE) 2015/849, art. 3(6) et 13(1)(b)', 'Recommandations 10 et 24 du GAFI : transparence des personnes morales'],
  screening: ['CMF art. L. 561-10 1° et R. 561-18 : personnes politiquement exposées', 'CMF art. L. 562-1 et suivants : gel des avoirs', 'Directive (UE) 2015/849, art. 20 à 23 : PPE', 'Recommandations 6 et 12 du GAFI : sanctions financières ciblées, PPE'],
  diligence: ['CMF art. L. 561-10 : mesures de vigilance complémentaires', 'Directive (UE) 2015/849, art. 18 : vigilance renforcée', 'Recommandations 1 et 10 du GAFI : approche par les risques'],
  tax: ['CGI art. 1649 AC : diligences et déclaration des comptes financiers (CRS / FATCA)', 'Directive 2014/107/UE (DAC2) : échange automatique d’informations'],
  risk: ['CMF art. L. 561-4-1 : classification des risques', 'Directive (UE) 2015/849, art. 8 : évaluation des risques', 'Recommandation 1 du GAFI : approche par les risques'],
  memo: ['CMF art. L. 561-12 : conservation des documents pendant cinq ans', 'Directive (UE) 2015/849, art. 40 : conservation', 'Recommandation 11 du GAFI : conservation des documents'],
  monitoring: ['CMF art. L. 561-6 : vigilance constante ; L. 561-10-2 : examen renforcé des opérations inhabituelles', 'Directive (UE) 2015/849, art. 13(1)(d) : surveillance continue', 'Recommandations 10 et 20 du GAFI'],
  report: ['CMF art. L. 561-15 : déclaration de soupçon à Tracfin ; L. 561-18 : confidentialité de la déclaration', 'Directive (UE) 2015/849, art. 33 et 39 : déclaration, interdiction de divulgation', 'Recommandations 20 et 21 du GAFI'],
};

export function legalRefs(topic: LegalTopic, language: string): LegalRef[] {
  const en = LEGAL_BASIS[topic];
  if (language !== 'fr') return en;
  return LEGAL_BASIS_FR[topic].map((text, i) => ({ ...en[i]!, text: text.replaceAll(' : ', '\u202f: ').replaceAll(' ; ', '\u202f; ') }));
}
