import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { safePhotoUrl, safeUrl } from "../src/lib/safeUrl";
import {
  authorsPayloadSchema,
  normalizeOrcidUrl,
  normalizeScholarUrl,
  objectIdSchema,
  parseJsonBody,
  stripDangerousKeys,
} from "../src/lib/validators";
import { checkRateLimit } from "../src/lib/rateLimit";
import { resolveApiUrl } from "../src/lib/api";
import {
  buildMergedProfileUpdates,
  formatMemberRoleLabel,
} from "../src/lib/teamDefaults";

test("safeUrl allows only http and https protocols", () => {
  assert.equal(safeUrl("https://nedaas.org/paper"), "https://nedaas.org/paper");
  assert.equal(safeUrl("http://example.com"), "http://example.com/");
  assert.equal(safeUrl("javascript:alert(1)"), null);
  assert.equal(safeUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(safeUrl("vbscript:msgbox(1)"), null);
  assert.equal(safeUrl(""), null);
});

test("stripDangerousKeys drops NoSQL $ operators, dotted keys, and prototype keys", () => {
  const input = JSON.parse(
    '{"name":"Alice","$gt":"x","nested":{"$ne":1,"a.b":2,"ok":true},"__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2}}'
  );
  const cleaned = stripDangerousKeys(input) as Record<string, unknown>;
  assert.deepEqual(cleaned, { name: "Alice", nested: { ok: true } });
});

test("authorsPayloadSchema validates scholar links and blocks javascript URLs", () => {
  const valid = authorsPayloadSchema.safeParse(
    JSON.stringify([{ name: "Alice", scholarLink: "https://scholar.google.com/a" }])
  );
  assert.equal(valid.success, true);

  const xss = authorsPayloadSchema.safeParse(
    JSON.stringify([{ name: "Mallory", scholarLink: "javascript:alert(1)" }])
  );
  assert.equal(xss.success, false);
});

test("objectIdSchema enforces 24-hex ObjectId format", () => {
  assert.equal(objectIdSchema.safeParse("507f1f77bcf86cd799439011").success, true);
  assert.equal(objectIdSchema.safeParse("not-an-id").success, false);
});

test("parseJsonBody checks content-type, payload size, and strict schema", async () => {
  const schema = z.object({ title: z.string().min(1) }).strict();

  const wrongType = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: JSON.stringify({ title: "Hi" }),
  });
  const resType = await parseJsonBody(wrongType, schema);
  assert.equal(resType.ok, false);
  if (!resType.ok) assert.equal(resType.status, 415);

  const tooBig = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "a".repeat(200) }),
  });
  const resSize = await parseJsonBody(tooBig, schema, 50);
  assert.equal(resSize.ok, false);
  if (!resSize.ok) assert.equal(resSize.status, 413);

  const extraKey = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Ok", admin: true }),
  });
  const resStrict = await parseJsonBody(extraKey, schema);
  assert.equal(resStrict.ok, false);
  if (!resStrict.ok) assert.equal(resStrict.status, 400);
});

test("checkRateLimit enforces per-scope IP threshold", () => {
  const mkReq = () =>
    new Request("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.10" },
    });

  const r1 = checkRateLimit(mkReq(), "test-auth-scope", 2, 60_000);
  const r2 = checkRateLimit(mkReq(), "test-auth-scope", 2, 60_000);
  const r3 = checkRateLimit(mkReq(), "test-auth-scope", 2, 60_000);

  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
});

test("resolveApiUrl defaults to nedaas-backend and rejects non-http base overrides", () => {
  assert.equal(
    resolveApiUrl("/api/publications", undefined),
    "https://nedaas-backend-five.vercel.app/api/publications"
  );
  assert.equal(
    resolveApiUrl("api/auth/login", "https://nedaas-backend-five.vercel.app/"),
    "https://nedaas-backend-five.vercel.app/api/auth/login"
  );
  assert.equal(
    resolveApiUrl("/api/publications", "javascript:alert(1)"),
    "https://nedaas-backend-five.vercel.app/api/publications"
  );
});

test("normalizeScholarUrl, normalizeOrcidUrl, and safePhotoUrl protect against XSS", () => {
  assert.deepEqual(normalizeScholarUrl("qc6CJjYAAAAJ"), {
    valid: true,
    value: "https://scholar.google.com/citations?user=qc6CJjYAAAAJ",
  });
  assert.equal(normalizeScholarUrl("javascript:alert(1)").valid, false);
  assert.deepEqual(normalizeOrcidUrl("0000-0002-1825-0097"), {
    valid: true,
    value: "https://orcid.org/0000-0002-1825-0097",
  });
  assert.equal(normalizeOrcidUrl("not-an-orcid").valid, false);
  assert.equal(safePhotoUrl("/Images/Leader.png"), "/Images/Leader.png");
  assert.equal(safePhotoUrl("/Images/senior 1.jpeg"), "/Images/senior 1.jpeg");
  assert.equal(safePhotoUrl("Images/Asif.png"), "/Images/Asif.png");
  const longUrl = `https://media.licdn.com/dms/image/${"a".repeat(700)}`;
  assert.equal(safePhotoUrl(longUrl), longUrl);
  assert.equal(safePhotoUrl("/Images/../secret.png"), null);
  assert.equal(safePhotoUrl("javascript:alert(1)"), null);
  assert.equal(safePhotoUrl("data:image/jpeg;base64,/9j/4AAQ"), "data:image/jpeg;base64,/9j/4AAQ");
  assert.equal(safePhotoUrl("data:image/svg+xml;base64,PHN2Zz4="), null);
});

test("formatMemberRoleLabel uses custom designation or readable role fallback", () => {
  assert.equal(formatMemberRoleLabel("CVPR & Bioinformatics", "lead"), "CVPR & Bioinformatics");
  assert.equal(formatMemberRoleLabel("", "director"), "Lab Director");
  assert.equal(formatMemberRoleLabel("   ", "lead"), "Research Lead");
  assert.equal(formatMemberRoleLabel(null, "member"), "Lab Member");
  assert.equal(formatMemberRoleLabel(undefined, "unknown"), "Researcher");
});

test("buildMergedProfileUpdates transfers Firebase uid, keeps explicit edits, and fills missing fields", () => {
  const merged = buildMergedProfileUpdates(
    {
      _id: "source-1",
      uid: "firebase-real-uid",
      displayName: "OLD ALLCAPS NAME",
      photoUrl: "/Images/old.png",
      bio: "Registered bio",
      mobile: "01700000000",
      scholarLink: "https://scholar.google.com/citations?user=abc",
      researchInterests: ["AI", "XAI"],
      lead: "lead-9",
    },
    {
      _id: "target-1",
      uid: "manual-seed-lead-4",
      displayName: "Md. Moynul Islam",
      photoUrl: "/Images/MOYNUL.png",
      bio: "",
      researchInterests: [],
      lead: null,
    },
    {
      email: "moynul@example.com",
      displayName: "Md. Moynul Islam",
    }
  );

  assert.equal(merged.uid, "firebase-real-uid");
  assert.equal(merged.email, "moynul@example.com");
  assert.equal(merged.displayName, "Md. Moynul Islam");
  assert.equal(merged.photoUrl, undefined);
  assert.equal(merged.bio, "Registered bio");
  assert.equal(merged.mobile, "01700000000");
  assert.equal(
    merged.scholarLink,
    "https://scholar.google.com/citations?user=abc"
  );
  assert.deepEqual(merged.researchInterests, ["AI", "XAI"]);
  assert.equal(merged.lead, "lead-9");

  const manualMerged = buildMergedProfileUpdates(
    { _id: "s2", uid: "manual-placeholder", lead: "t2" },
    { _id: "t2", uid: "manual-1" },
    { email: "x@example.com" }
  );
  assert.equal(manualMerged.uid, undefined);
  assert.equal(manualMerged.lead, undefined);
});
