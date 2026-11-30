/**
 * TM09-33: a listing needs photos, pricing and room details before it goes
 * live. Pricing and room details are checked by ListingData.validateData();
 * photos are checked at submission.
 */
import "../helpers/env.ts";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { TestApi, listingPayload, seedDefaultGeocodes } from "../helpers/api.ts";

let api: TestApi;
let token: string;

before(async () => {
  api = await TestApi.start();
  seedDefaultGeocodes();
  token = (await api.registerUser({ name: "Photo Host" })).token;
});
after(async () => {
  await api.close();
});

describe("POST /api/listings photo requirement", () => {
  it("rejects a listing with no photos", async () => {
    const res = await api.post<{ problems?: string[] }>(
      "/api/listings",
      listingPayload({ photos: [] }),
      token,
    );
    assert.ok(res.status === 400 || res.status === 422, `got ${res.status}`);
    assert.ok(res.body.problems?.includes("Add at least one photo"), JSON.stringify(res.body));
  });

  it("rejects a listing that omits the photos field", async () => {
    const { photos: _omitted, ...body } = listingPayload();
    const res = await api.post("/api/listings", body, token);
    assert.ok(res.status === 400 || res.status === 422, `got ${res.status}`);
  });

  it("accepts a listing with one photo", async () => {
    const res = await api.post("/api/listings", listingPayload(), token);
    assert.equal(res.status, 201, JSON.stringify(res.body));
  });
});
