import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { buildProposalPdfHtml } from "../../src/lib/pdf/proposal-html-template";
import { sanitizePdfFilename } from "../../src/lib/pdf/pdf-utils";
import { validBrief, validOffer, validProposal, validReview } from "./fixtures";

describe("PDF utilities and template", () => {
  test("sanitizes prospect names into stable PDF filenames", () => {
    assert.equal(sanitizePdfFilename("Belle Peau CI"), "belle-peau-ci");
    assert.equal(sanitizePdfFilename("  Côte d'Ivoire / Santé & Beauté  "), "cote-d-ivoire-sante-beaute");
    assert.equal(sanitizePdfFilename("!!!"), "prospect");
  });

  test("renders the commercial PDF structure with pricing and budget separation", () => {
    const html = buildProposalPdfHtml({
      brief: validBrief,
      offer: validOffer,
      proposal: validProposal,
      review: validReview,
      dateLabel: "06 juillet 2026",
    });

    assert.match(html, /Proposition commerciale/);
    assert.match(html, /Belle Peau CI/);
    assert.match(html, /Options d'accompagnement/);
    assert.match(html, /1 200 000 FCFA/);
    assert.match(html, /Budget publicitaire séparé/);
    assert.match(html, /Email d'accompagnement/);
  });

  test("escapes user-provided HTML before injecting content into the template", () => {
    const brief = structuredClone(validBrief);
    const proposal = structuredClone(validProposal);

    brief.prospect.entreprise = "<Belle & Peau>";
    proposal.destinataire.entreprise = "<Belle & Peau>";

    const html = buildProposalPdfHtml({
      brief,
      offer: validOffer,
      proposal,
      review: validReview,
      dateLabel: "06 juillet 2026",
    });

    assert.match(html, /&lt;Belle &amp; Peau&gt;/);
    assert.doesNotMatch(html, /<Belle & Peau>/);
  });
});
