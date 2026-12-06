import {
  RegExpMatcher,
  TextCensor,
  asteriskCensorStrategy,
  englishDataset,
  englishRecommendedTransformers,
} from "obscenity";

// Server-side filter for text other people can see (comments, workout
// titles/notes, names, plan names, gym reviews). Apple requires apps with
// user-generated content to filter objectionable material *before* it's
// posted (App Review guideline 1.2) — report/block alone isn't enough.
//
// `obscenity`'s English preset catches slurs and profanity including
// leetspeak and look-alike characters (e.g. "n1gg3r", "f*ck") while avoiding
// Scunthorpe-style false positives; it was checked against every exercise
// name in the library with zero hits.

const matcher = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

const censor = new TextCensor().setStrategy(asteriskCensorStrategy());

/**
 * Returns the text with any objectionable words replaced by asterisks.
 * Used for posted content (comments, workout titles/notes, plan names,
 * reviews) so a stray word filters out instead of throwing away the user's
 * whole workout or comment.
 */
export function cleanText(text: string): string;
export function cleanText(text: string | null | undefined): string | null | undefined;
export function cleanText(text: string | null | undefined) {
  if (!text) return text;
  const matches = matcher.getAllMatches(text);
  return matches.length === 0 ? text : censor.applyTo(text, matches);
}

export function containsObjectionable(text: string | null | undefined): boolean {
  return Boolean(text) && matcher.hasMatch(text!);
}

/**
 * Throws a user-facing error if any of the given fields contains
 * objectionable language. `fields` maps a human label to its value. For
 * identity fields (display names) where censoring would look broken.
 */
export function assertAcceptable(fields: Record<string, string | null | undefined>) {
  for (const [label, value] of Object.entries(fields)) {
    if (containsObjectionable(value)) {
      throw new Error(`Your ${label} contains language that isn't allowed on Racked. Please edit it and try again.`);
    }
  }
}
