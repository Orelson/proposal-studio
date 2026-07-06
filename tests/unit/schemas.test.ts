import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { performance } from "node:perf_hooks";
import { isValidCommercialBrief } from "../../src/lib/schemas/commercial-brief-schema";
import { isValidCommercialOffer } from "../../src/lib/schemas/commercial-offer-schema";
import { isValidProposalDraft } from "../../src/lib/schemas/proposal-draft-schema";
import {
  enforceProposalReviewDecision,
  isValidProposalReview,
  reviewRequiresCorrection,
} from "../../src/lib/schemas/proposal-review-schema";
import { validBrief, validOffer, validProposal, validReview } from "./fixtures";

describe("IA response schemas", () => {
  test("accepts complete Belle Peau CI fixtures", () => {
    assert.equal(isValidCommercialBrief(validBrief), true);
    assert.equal(isValidCommercialOffer(validOffer), true);
    assert.equal(isValidProposalDraft(validProposal), true);
    assert.equal(isValidProposalReview(validReview), true);
  });

  test("rejects an offer that does not contain exactly three pricing options", () => {
    const offer = structuredClone(validOffer);
    offer.options_tarifaires = offer.options_tarifaires.slice(0, 2);

    assert.equal(isValidCommercialOffer(offer), false);
  });

  test("rejects proposal pricing that is not expressed in FCFA", () => {
    const proposal = structuredClone(validProposal);
    proposal.options_tarifaires[0].prix = "750 000";

    assert.equal(isValidProposalDraft(proposal), false);
  });

  test("requires correction when the review contains forbidden commercial guarantees", () => {
    const review = structuredClone(validReview);
    review.verification_promesses.garantie_chiffre_affaires = "oui";

    assert.equal(reviewRequiresCorrection(review), true);
    assert.equal(enforceProposalReviewDecision(review).decision, "corriger");
  });

  test("keeps pure schema validation comfortably fast", () => {
    const start = performance.now();

    for (let index = 0; index < 1_000; index += 1) {
      assert.equal(isValidCommercialBrief(validBrief), true);
      assert.equal(isValidCommercialOffer(validOffer), true);
      assert.equal(isValidProposalDraft(validProposal), true);
      assert.equal(isValidProposalReview(validReview), true);
    }

    const elapsedMs = performance.now() - start;
    assert.ok(elapsedMs < 1_000, `Schema validation took ${elapsedMs.toFixed(1)}ms`);
  });
});
