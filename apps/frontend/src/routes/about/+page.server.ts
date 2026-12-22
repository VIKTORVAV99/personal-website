import {
  createBreadcrumbListSchema,
  createNodeRef,
  createProfilePageSchema,
} from "structured-data-generators";

import { SITE_URL } from "#lib/config.ts";
import { SITE_WEBSITE_REF } from "#lib/seo/index.ts";
import {
  PORTRAIT_ID,
  PROFILE_DATE_CREATED,
  PROFILE_DATE_MODIFIED,
  siteOwnerPerson,
} from "#lib/seo/person.ts";

import type { PageServerLoad } from "./$types";

const pageUrl = `${SITE_URL}/about`;
const breadcrumbId = `${pageUrl}#breadcrumb`;

const structuredData = [
  createProfilePageSchema({
    "@id": pageUrl,
    url: pageUrl,
    name: "About",
    inLanguage: "en",
    isPartOf: SITE_WEBSITE_REF,
    breadcrumb: createNodeRef(breadcrumbId),
    primaryImageOfPage: createNodeRef(PORTRAIT_ID),
    dateCreated: PROFILE_DATE_CREATED,
    dateModified: PROFILE_DATE_MODIFIED,
    mainEntity: siteOwnerPerson,
  }),
  createBreadcrumbListSchema([{ name: "Home", url: SITE_URL }, { name: "About" }], {
    "@id": breadcrumbId,
  }),
];

export const load = (() => ({
  structuredData,
})) satisfies PageServerLoad;
