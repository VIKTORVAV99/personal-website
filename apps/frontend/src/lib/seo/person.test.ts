import { describe, expect, it } from "bun:test";

import { SITE_URL } from "#lib/config.ts";

import { siteOwnerPerson } from "./person";

const ORGANIZATION_FIELDS = ["worksFor", "alumniOf", "recognizedBy"];

describe("siteOwnerPerson", () => {
  it("describes each organization once, then refers to it by @id", () => {
    const organizations: unknown[] = [];
    JSON.stringify(siteOwnerPerson, (field, node) => {
      if (ORGANIZATION_FIELDS.includes(field))
        organizations.push(...[node].flat().filter((item) => item["@type"] !== "EmployeeRole"));
      return node;
    });

    const full = (id: string, name: string) =>
      expect.objectContaining({ "@type": expect.any(String), "@id": `${SITE_URL}/#${id}`, name });
    const reference = (id: string) => ({ "@id": `${SITE_URL}/#${id}` });

    expect(organizations).toEqual([
      full("electricity-maps", "Electricity Maps"),
      reference("electricity-maps"),
      full("ikea", "IKEA"),
      reference("ikea"),
      full("halmstad-university", "Halmstad University"),
      full("haganasskolan", "Haganässkolan"),
      reference("halmstad-university"),
      reference("haganasskolan"),
    ]);
  });
});
