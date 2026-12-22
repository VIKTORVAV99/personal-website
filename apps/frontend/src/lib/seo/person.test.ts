import { describe, expect, it } from "bun:test";

import { SITE_URL } from "#lib/config.ts";

import { siteOwnerPerson } from "./person";

const ORGANIZATION_TYPES = [
  "Organization",
  "EducationalOrganization",
  "CollegeOrUniversity",
  "HighSchool",
];

describe("siteOwnerPerson", () => {
  it("identifies each organization by one @id on the home page", () => {
    const ids = new Set<string>();
    JSON.stringify(siteOwnerPerson, (_key, node) => {
      if (ORGANIZATION_TYPES.includes(node?.["@type"])) ids.add(`${node.name}: ${node["@id"]}`);
      return node;
    });

    expect(ids).toEqual(
      new Set([
        `Electricity Maps: ${SITE_URL}/#electricity-maps`,
        `IKEA: ${SITE_URL}/#ikea`,
        `Halmstad University: ${SITE_URL}/#halmstad-university`,
        `Haganässkolan: ${SITE_URL}/#haganasskolan`,
      ]),
    );
  });
});
