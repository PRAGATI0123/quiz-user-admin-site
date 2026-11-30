// Imports quiz questions from a CSV file into MongoDB.
//
// Usage:
//   npm run import-questions                      -> imports data/questions.csv
//   npm run import-questions -- path/to/file.csv  -> imports another file
//
// CSV columns (header row required):
//   category, question, option_a, option_b, option_c, option_d, correct
// "correct" is the letter of the right option: A, B, C or D.
//
// - Categories that don't exist yet are created (names are matched ignoring case).
// - A question that already exists in the same category (same text) is skipped,
//   so running the import twice does not create duplicates.
// - If any row is invalid, nothing is imported and every problem is listed.
//
// Reads MONGODB_URI from .env.local (passed in by the npm script).

import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const OPTION_COUNT = 4; // keep in sync with src/lib/quiz-constants.ts
const LETTERS = ["A", "B", "C", "D"];
const COLUMNS = ["category", "question", "option_a", "option_b", "option_c", "option_d", "correct"];

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local");
  process.exit(1);
}

const file = path.resolve(process.argv[2] ?? "data/questions.csv");
if (!fs.existsSync(file)) {
  console.error(`CSV file not found: ${file}`);
  process.exit(1);
}

/** Minimal CSV parser: handles quoted fields, "" escapes, commas and newlines inside quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== "")); // drop blank lines
}

// ---- Read and validate the CSV (same rules as the admin "Add question" form) ----
const rows = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
const header = (rows.shift() ?? []).map((h) => h.trim().toLowerCase());
const missing = COLUMNS.filter((c) => !header.includes(c));
if (missing.length > 0) {
  console.error(`The CSV header is missing column(s): ${missing.join(", ")}`);
  console.error(`Expected: ${COLUMNS.join(",")}`);
  process.exit(1);
}
const col = Object.fromEntries(COLUMNS.map((c) => [c, header.indexOf(c)]));

const errors = [];
const questions = rows.map((cells, i) => {
  const line = i + 2; // +1 for the header, +1 because lines start at 1
  const get = (name) => (cells[col[name]] ?? "").trim();

  const category = get("category");
  const text = get("question");
  const options = ["option_a", "option_b", "option_c", "option_d"].map(get);
  const correctLetter = get("correct").toUpperCase();
  const correctIndex = LETTERS.indexOf(correctLetter);

  if (category.length < 2 || category.length > 40) errors.push(`Line ${line}: category must be 2-40 characters`);
  if (text.length < 5 || text.length > 500) errors.push(`Line ${line}: question must be 5-500 characters`);
  if (options.some((o) => !o)) errors.push(`Line ${line}: all ${OPTION_COUNT} options are required`);
  if (options.some((o) => o.length > 200)) errors.push(`Line ${line}: each option must be at most 200 characters`);
  if (new Set(options.map((o) => o.toLowerCase())).size !== OPTION_COUNT)
    errors.push(`Line ${line}: options must all be different`);
  if (correctIndex === -1) errors.push(`Line ${line}: "correct" must be A, B, C or D (got "${get("correct")}")`);

  return { line, category, text, options, correctIndex };
});

if (errors.length > 0) {
  console.error(`Nothing was imported. Fix these ${errors.length} problem(s) in ${file}:`);
  errors.forEach((e) => console.error("  - " + e));
  process.exit(1);
}

// ---- Import ----
const caseInsensitive = { locale: "en", strength: 2 };

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  const categoriesCol = db.collection("categories");
  const questionsCol = db.collection("questions");

  const summary = new Map(); // category name -> { created, added, skipped }
  const categoryIds = new Map(); // lowercased name -> _id

  for (const name of [...new Set(questions.map((q) => q.category))]) {
    let category = await categoriesCol.findOne({ name }, { collation: caseInsensitive });
    let created = false;
    if (!category) {
      const now = new Date();
      const result = await categoriesCol.insertOne({ name, description: "", createdAt: now, updatedAt: now, __v: 0 });
      category = { _id: result.insertedId, name };
      created = true;
    }
    categoryIds.set(name.toLowerCase(), category._id);
    summary.set(category.name, { created, added: 0, skipped: 0 });
  }

  const toInsert = [];
  for (const q of questions) {
    const categoryId = categoryIds.get(q.category.toLowerCase());
    const categoryName = [...summary.keys()].find((n) => n.toLowerCase() === q.category.toLowerCase());
    const stats = summary.get(categoryName);

    const exists =
      toInsert.some((t) => t.category.equals(categoryId) && t.text.toLowerCase() === q.text.toLowerCase()) ||
      (await questionsCol.findOne({ category: categoryId, text: q.text }, { collation: caseInsensitive }));

    if (exists) {
      stats.skipped++;
      continue;
    }

    const now = new Date();
    toInsert.push({
      text: q.text,
      options: q.options,
      correctIndex: q.correctIndex,
      category: categoryId,
      createdAt: now,
      updatedAt: now,
      __v: 0,
    });
    stats.added++;
  }

  if (toInsert.length > 0) await questionsCol.insertMany(toInsert);

  console.log(`Imported from ${path.relative(process.cwd(), file)}:`);
  for (const [name, s] of summary) {
    const note = s.created ? " (new category)" : "";
    console.log(`  ${name}${note}: ${s.added} added, ${s.skipped} already existed`);
  }
  console.log(`Total: ${toInsert.length} questions added.`);
} catch (error) {
  console.error("Import failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
