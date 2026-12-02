import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidObjectId,
  isValidEmail,
  isHttpUrl,
  validateIdArray,
  validateAuthorsPayload,
} from "../utils/validators.js";
import { safeUrl } from "../../frontend/src/utils/safeUrl.js";

test("ObjectId and array validation reject injection objects and malformed IDs", () => {
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isValidObjectId("not-an-id"), false);
  assert.equal(isValidObjectId({ $ne: "" }), false);
  assert.equal(validateIdArray(["507f1f77bcf86cd799439011"]), true);
  assert.equal(validateIdArray(["507f1f77bcf86cd799439011", "bad"]), false);
  assert.equal(validateIdArray("507f1f77bcf86cd799439011"), false);
});

test("URL and XSS sanitization block javascript/data protocols", () => {
  assert.equal(isHttpUrl("https://nedaas.org/paper"), true);
  assert.equal(isHttpUrl("http://localhost:5173"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("data:text/html,<script>alert(1)</script>"), false);

  assert.equal(safeUrl("https://scholar.google.com/citations?user=123"), "https://scholar.google.com/citations?user=123");
  assert.equal(safeUrl("javascript:alert(document.cookie)"), null);
  assert.equal(safeUrl("vbscript:msgbox(1)"), null);
  assert.equal(safeUrl("data:text/html,xss"), null);
});

test("validateAuthorsPayload validates author JSON and blocks XSS scholarLink", () => {
  const ok = validateAuthorsPayload(
    JSON.stringify([{ name: "Alice", scholarLink: "https://scholar.google.com/a" }])
  );
  assert.equal(ok.valid, true);

  const bad = validateAuthorsPayload(
    JSON.stringify([{ name: "Alice", scholarLink: "javascript:alert(1)" }])
  );
  assert.equal(bad.valid, false);

  const plain = validateAuthorsPayload("Alice, Bob");
  assert.equal(plain.valid, true);
  assert.equal(isValidEmail("user@example.com"), true);
  assert.equal(isValidEmail({ $gt: "" }), false);
});
