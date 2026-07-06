/**
 * lib/pdf/proposal-html-template.ts
 * Template HTML imprimable pour l'export PDF premium des propositions.
 */

import type { CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import type { CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import type { ProposalDraft, ProposalDraftPricingOption, ProposalDraftSection } from "@/lib/schemas/proposal-draft-schema";
import type { ProposalReview } from "@/lib/schemas/proposal-review-schema";

interface BuildProposalPdfHtmlParams {
  brief: CommercialBrief;
  offer: CommercialOffer;
  proposal: ProposalDraft;
  review?: ProposalReview | null;
  dateLabel: string;
}

const ORDERED_SECTIONS = [
  "Résumé exécutif",
  "Compréhension du besoin",
  "Objectifs de la collaboration",
  "Enjeux identifiés",
  "Approche recommandée",
  "Plan d’action",
  "Livrables",
  "Planning prévisionnel",
] as const;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeCssString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, " ")
    .replace(/&/g, "\\26 ")
    .replace(/</g, "\\3C ")
    .replace(/>/g, "\\3E ");
}

function plain(value: unknown, fallback = "Non précisé"): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function text(value: unknown, fallback = "Non précisé"): string {
  return escapeHtml(plain(value, fallback));
}

function normalizeTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function htmlId(title: string, index: number): string {
  const slug = normalizeTitle(title).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `section-${index + 1}-${slug || "contenu"}`;
}

function findSection(sections: ProposalDraftSection[] | undefined, title: string): ProposalDraftSection | null {
  if (!Array.isArray(sections)) return null;
  const normalized = normalizeTitle(title);
  return sections.find((section) => normalizeTitle(section.titre) === normalized) || null;
}

function paragraphize(value: unknown): string {
  const content = plain(value);
  if (content === "Non précisé") return `<p class="muted">Non précisé</p>`;

  return content
    .split(/\n{2,}/g)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`)
    .join("");
}

function list(items: unknown): string {
  if (!Array.isArray(items) || items.length === 0) {
    return `<p class="muted">Non précisé</p>`;
  }

  const values = items
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  if (values.length === 0) return `<p class="muted">Non précisé</p>`;

  return `<ul>${values.map((item) => `<li>${text(item)}</li>`).join("")}</ul>`;
}

function sectionIntro(proposal: ProposalDraft, title: string): string {
  return findSection(proposal.sections, title)?.contenu || "";
}

function renderNarrativeSection(proposal: ProposalDraft, title: string, index: number): string {
  const section = findSection(proposal.sections, title);
  const id = htmlId(title, index);

  return `
    <section id="${id}" class="pdf-section">
      <div class="section-kicker">Section ${index + 1}</div>
      <h2>${text(title)}</h2>
      <div class="rich-text">${paragraphize(section?.contenu)}</div>
    </section>
  `;
}

function isRecommendedOption(option: ProposalDraftPricingOption, index: number, offer: CommercialOffer): boolean {
  const name = normalizeTitle(option.nom);
  const recommendedName = normalizeTitle(offer.offre_recommandee?.nom || "");
  const recommendedLevel = normalizeTitle(offer.offre_recommandee?.niveau || "");

  return (
    name.includes("recommand") ||
    (recommendedName.length > 0 && name.includes(recommendedName)) ||
    (recommendedLevel.length > 0 && name.includes(recommendedLevel)) ||
    index === 1
  );
}

function renderPricingCards(proposal: ProposalDraft, offer: CommercialOffer): string {
  if (!Array.isArray(proposal.options_tarifaires) || proposal.options_tarifaires.length === 0) {
    return `<div class="empty-state">Aucune option tarifaire n'a été renseignée dans la proposition.</div>`;
  }

  return proposal.options_tarifaires
    .map((option, index) => {
      const recommended = isRecommendedOption(option, index, offer);

      return `
        <article class="pricing-card ${recommended ? "pricing-card-recommended" : ""}">
          <div class="pricing-card-head">
            <div>
              <div class="pricing-index">Option ${index + 1}</div>
              <h3>${text(option.nom)}</h3>
            </div>
            ${recommended ? `<div class="recommended-badge">Recommandée</div>` : ""}
          </div>
          <div class="pricing-body">
            <div class="price">${text(option.prix)}</div>
            <div>
              <p class="pricing-description">${text(option.description)}</p>
              ${list(option.details)}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderReviewNote(review: ProposalReview | null | undefined, offer: CommercialOffer): string {
  if (!review) {
    return `
      <div class="insight-box">
        <strong>Offre recommandée</strong>
        <p>${text(offer.offre_recommandee?.nom)}. Contrôle qualité non renseigné dans ce rendu.</p>
      </div>
    `;
  }

  return `
    <div class="insight-box">
      <strong>Offre recommandée</strong>
      <p>${text(offer.offre_recommandee?.nom)}. Contrôle qualité validé avec un score de ${text(String(Math.round(review.score_global)))}/100. Les honoraires restent distincts du budget publicitaire.</p>
    </div>
  `;
}

export function buildProposalPdfHtml({
  brief,
  offer,
  proposal,
  review,
  dateLabel,
}: BuildProposalPdfHtmlParams): string {
  const companyName = plain(proposal.destinataire?.entreprise || brief.prospect?.entreprise, "Non précisé");
  const prospectName = plain(proposal.destinataire?.nom || brief.prospect?.nom, "Non précisé");
  const sector = plain(proposal.destinataire?.secteur || brief.prospect?.secteur, "Non précisé");
  const documentTitle = plain(proposal.titre_document, "Proposition commerciale");
  const documentSubtitle = plain(proposal.sous_titre, "Accompagnement marketing digital");
  const consultantName = "Nom du consultant à compléter";
  const footerLabel = `Proposition commerciale | ${companyName} | ${dateLabel}`;

  const narrativeSections = ORDERED_SECTIONS.map((title, index) => renderNarrativeSection(proposal, title, index)).join("");
  const tocItems = [
    ...ORDERED_SECTIONS.map((title, index) => ({ label: title, href: `#${htmlId(title, index)}` })),
    { label: "Options d'accompagnement", href: "#options-accompagnement" },
    { label: "Modalités de collaboration", href: "#modalites-collaboration" },
    { label: "Conditions de paiement", href: "#conditions-paiement" },
    { label: "Prochaines étapes", href: "#prochaines-etapes" },
    { label: "Conclusion", href: "#conclusion" },
    { label: "Email d'accompagnement", href: "#email-accompagnement" },
  ];

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${text(documentTitle)}</title>
  <style>
    @page {
      size: A4;
      margin: 15mm 14mm 18mm;
      @bottom-center {
        content: "${escapeCssString(footerLabel)} | Page " counter(page) " / " counter(pages);
        color: #667085;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 7.4pt;
      }
    }

    @page:first {
      margin: 0;
      @bottom-center {
        content: "";
      }
    }

    * {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      color: #17202A;
      background: #FFFFFF;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 10.3pt;
      line-height: 1.58;
      overflow-wrap: anywhere;
    }

    body {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    h1,
    h2,
    h3,
    p {
      margin: 0;
    }

    h1 {
      max-width: 150mm;
      color: #FFFFFF;
      font-size: 32pt;
      line-height: 1.08;
      letter-spacing: 0;
      margin-top: 9mm;
    }

    h2 {
      color: #112A42;
      font-size: 18pt;
      line-height: 1.18;
      letter-spacing: 0;
      margin: 0 0 7mm;
      break-after: avoid;
      page-break-after: avoid;
    }

    h3 {
      color: #112A42;
      font-size: 12.5pt;
      line-height: 1.25;
      letter-spacing: 0;
      margin: 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    p {
      margin: 0 0 4.2mm;
      orphans: 3;
      widows: 3;
    }

    ul {
      margin: 3mm 0 0;
      padding-left: 5mm;
    }

    li {
      margin: 0 0 2.2mm;
      padding-left: 1mm;
      orphans: 2;
      widows: 2;
    }

    .cover {
      position: relative;
      min-height: 297mm;
      padding: 22mm 20mm 18mm;
      color: #FFFFFF;
      background: #112A42;
      overflow: hidden;
      break-after: page;
      page-break-after: always;
    }

    .cover:before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(90deg, rgba(215, 162, 74, 0.95) 0, rgba(215, 162, 74, 0.95) 6mm, transparent 6mm),
        radial-gradient(circle at 87% 18%, rgba(130, 193, 255, 0.18) 0, rgba(130, 193, 255, 0.08) 34mm, transparent 70mm);
    }

    .cover:after {
      content: "";
      position: absolute;
      right: 18mm;
      bottom: 22mm;
      width: 72mm;
      height: 1.2mm;
      background: #D7A24A;
    }

    .cover-content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      min-height: 257mm;
    }

    .cover-top {
      display: flex;
      justify-content: space-between;
      gap: 16mm;
      align-items: flex-start;
      margin-bottom: 34mm;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      color: #FFFFFF;
    }

    .brand-mark {
      width: 31px;
      height: 31px;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #D7A24A;
      color: #112A42;
      font-weight: 900;
    }

    .cover-date {
      color: #DDEBFA;
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 999px;
      padding: 7px 12px;
      font-size: 8.5pt;
      white-space: nowrap;
    }

    .cover-kicker {
      color: #D7A24A;
      font-size: 9pt;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 4mm;
    }

    .cover-subtitle {
      max-width: 142mm;
      color: #DDEBFA;
      font-size: 13pt;
      line-height: 1.42;
      margin-top: 6mm;
    }

    .cover-tags {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 10mm;
    }

    .cover-tag {
      border: 1px solid rgba(130, 193, 255, 0.35);
      border-radius: 999px;
      color: #F7F8FA;
      padding: 6px 10px;
      font-size: 8.5pt;
      font-weight: 700;
    }

    .cover-meta {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 4mm;
      margin-top: auto;
    }

    .meta-card,
    .prepared-card {
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.08);
      padding: 4.2mm;
      min-height: 24mm;
    }

    .prepared-card {
      grid-column: span 3;
      min-height: 22mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8mm;
    }

    .meta-label {
      color: #82C1FF;
      font-size: 7.4pt;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 2mm;
    }

    .meta-value {
      color: #FFFFFF;
      font-size: 10.4pt;
      font-weight: 800;
      line-height: 1.32;
    }

    .document-page {
      background: #FFFFFF;
    }

    .toc {
      min-height: 248mm;
      padding-top: 2mm;
      break-after: page;
      page-break-after: always;
    }

    .section-kicker,
    .pricing-index {
      color: #D7A24A;
      font-size: 7.8pt;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 2.2mm;
      break-after: avoid;
      page-break-after: avoid;
    }

    .toc-layout {
      display: grid;
      grid-template-columns: 1fr 55mm;
      gap: 10mm;
      align-items: start;
    }

    .toc-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3mm;
      margin-top: 8mm;
    }

    .toc-item {
      display: flex;
      gap: 3mm;
      min-height: 13mm;
      align-items: center;
      text-decoration: none;
      color: #17202A;
      border: 1px solid #E4E7EC;
      border-radius: 7px;
      background: #F7F8FA;
      padding: 3mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .toc-number {
      width: 8mm;
      height: 8mm;
      flex: 0 0 8mm;
      border-radius: 999px;
      background: #112A42;
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 7pt;
      font-weight: 900;
    }

    .toc-label {
      font-size: 9pt;
      font-weight: 800;
      line-height: 1.25;
    }

    .insight-box,
    .empty-state {
      border: 1px solid #E4E7EC;
      border-radius: 8px;
      background: #F7F8FA;
      padding: 5mm;
      color: #42505D;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .insight-box strong,
    .info-box strong {
      display: block;
      color: #112A42;
      margin-bottom: 2mm;
      font-size: 9.4pt;
    }

    .pdf-section {
      padding: 0 0 8mm;
      margin: 0 0 8mm;
      border-bottom: 1px solid #E4E7EC;
      break-inside: auto;
      page-break-inside: auto;
    }

    .rich-text {
      color: #27313C;
      max-width: 172mm;
    }

    .section-note {
      border-left: 3px solid #D7A24A;
      background: #F7F8FA;
      padding: 3.5mm 4mm;
      margin-bottom: 5mm;
      color: #42505D;
    }

    .page-break {
      break-before: page;
      page-break-before: always;
    }

    .keep-together {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .pricing-stack {
      display: block;
      margin-top: 5mm;
    }

    .pricing-card {
      border: 1px solid #E4E7EC;
      border-radius: 8px;
      background: #FFFFFF;
      padding: 5mm;
      box-shadow: 0 6px 18px rgba(17, 42, 66, 0.07);
      margin-bottom: 5mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .pricing-card-recommended {
      border-color: rgba(215, 162, 74, 0.8);
      box-shadow: 0 8px 22px rgba(215, 162, 74, 0.16);
    }

    .pricing-card-head {
      display: flex;
      justify-content: space-between;
      gap: 5mm;
      align-items: flex-start;
      margin-bottom: 4mm;
    }

    .recommended-badge {
      color: #112A42;
      background: #F6E7C6;
      border: 1px solid rgba(215, 162, 74, 0.72);
      border-radius: 999px;
      padding: 4px 9px;
      font-size: 7.5pt;
      font-weight: 900;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .pricing-body {
      display: grid;
      grid-template-columns: 48mm minmax(0, 1fr);
      gap: 7mm;
      align-items: start;
    }

    .price {
      color: #112A42;
      background: #F7F8FA;
      border-left: 4px solid #D7A24A;
      border-radius: 5px;
      font-size: 17pt;
      line-height: 1.12;
      font-weight: 900;
      padding: 4mm;
      min-height: 18mm;
      display: flex;
      align-items: center;
    }

    .pricing-description {
      color: #42505D;
      font-weight: 700;
    }

    .conditions-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4mm;
      margin-top: 5mm;
    }

    .info-box {
      border: 1px solid #E4E7EC;
      border-radius: 8px;
      background: #F7F8FA;
      padding: 4.5mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .budget-box {
      border-color: rgba(215, 162, 74, 0.72);
      background: #FFF8EC;
    }

    .muted {
      color: #667085;
    }

    .appendix-email {
      white-space: normal;
    }
  </style>
</head>
<body>
  <main>
    <section class="cover">
      <div class="cover-content">
        <div class="cover-top">
          <div class="brand">
            <span class="brand-mark">PS</span>
            <span>Proposal Studio</span>
          </div>
          <div class="cover-date">${text(dateLabel)}</div>
        </div>

        <div>
          <div class="cover-kicker">Proposition commerciale</div>
          <h1>${text(companyName)}</h1>
          <p class="cover-subtitle">${text(documentSubtitle)}</p>
          <div class="cover-tags">
            <span class="cover-tag">Accompagnement marketing digital</span>
            <span class="cover-tag">${text(sector)}</span>
          </div>
        </div>

        <div class="cover-meta">
          <div class="meta-card">
            <div class="meta-label">Entreprise prospecte</div>
            <div class="meta-value">${text(companyName)}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Contact</div>
            <div class="meta-value">${text(prospectName)}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Secteur</div>
            <div class="meta-value">${text(sector)}</div>
          </div>
          <div class="prepared-card">
            <div>
              <div class="meta-label">Préparé par</div>
              <div class="meta-value">${text(consultantName)}</div>
            </div>
            <div>
              <div class="meta-label">Document</div>
              <div class="meta-value">${text(documentTitle)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="document-page">
      <section class="toc">
        <div class="toc-layout">
          <div>
            <div class="section-kicker">Document</div>
            <h2>Sommaire</h2>
            <div class="toc-list">
              ${tocItems
                .map(
                  (item, index) => `
                    <a class="toc-item" href="${item.href}">
                      <span class="toc-number">${index + 1}</span>
                      <span class="toc-label">${text(item.label)}</span>
                    </a>
                  `,
                )
                .join("")}
            </div>
          </div>
          ${renderReviewNote(review, offer)}
        </div>
      </section>

      ${narrativeSections}

      <section id="options-accompagnement" class="pdf-section page-break">
        <div class="section-kicker">Options d'accompagnement</div>
        <h2>Options d'accompagnement</h2>
        <div class="section-note">${paragraphize(sectionIntro(proposal, "Options d’accompagnement"))}</div>
        <div class="pricing-stack">
          ${renderPricingCards(proposal, offer)}
        </div>
      </section>

      <section id="modalites-collaboration" class="pdf-section">
        <div class="section-kicker">Modalités</div>
        <h2>Modalités de collaboration</h2>
        <div class="rich-text">${paragraphize(sectionIntro(proposal, "Modalités de collaboration"))}</div>
      </section>

      <section id="conditions-paiement" class="pdf-section">
        <div class="section-kicker">Conditions</div>
        <h2>Conditions de paiement</h2>
        <div class="conditions-grid">
          <div class="info-box">
            <strong>Honoraires</strong>
            ${paragraphize(proposal.conditions?.paiement)}
          </div>
          <div class="info-box budget-box">
            <strong>Budget publicitaire séparé</strong>
            ${paragraphize(proposal.conditions?.budget_publicitaire)}
          </div>
          <div class="info-box">
            <strong>Validité de la proposition</strong>
            <p>${text(proposal.conditions?.validite)}</p>
          </div>
          <div class="info-box">
            <strong>Conditions importantes</strong>
            ${list(proposal.conditions?.notes_importantes)}
          </div>
        </div>
      </section>

      <section id="prochaines-etapes" class="pdf-section keep-together">
        <div class="section-kicker">Suite</div>
        <h2>Prochaines étapes</h2>
        ${list(proposal.prochaines_etapes)}
      </section>

      <section id="conclusion" class="pdf-section keep-together">
        <div class="section-kicker">Conclusion</div>
        <h2>Conclusion</h2>
        <div class="rich-text">${paragraphize(proposal.message_conclusion)}</div>
      </section>

      <section id="email-accompagnement" class="pdf-section page-break appendix-email">
        <div class="section-kicker">Annexe</div>
        <h2>Email d'accompagnement</h2>
        <div class="info-box">
          <strong>Objet</strong>
          <p>${text(proposal.email_accompagnement?.objet)}</p>
        </div>
        <div class="info-box" style="margin-top: 5mm;">
          <strong>Corps de l'email</strong>
          ${paragraphize(proposal.email_accompagnement?.corps)}
        </div>
      </section>
    </div>
  </main>
</body>
</html>`;
}
