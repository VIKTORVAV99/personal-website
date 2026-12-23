import {
  createPersonSchema,
  createOrganizationSchema,
  createCountrySchema,
  createCollegeOrUniversitySchema,
  createHighSchoolSchema,
  createEmployeeRoleSchema,
  createPlaceSchema,
  createDefinedTermSchema,
  createEducationalCredentialSchema,
  createImageObjectSchema,
  createNodeRef,
} from "structured-data-generators";

import portrait from "#images/Viktor_Andersson.jpeg";
import {
  AUTHOR_FAMILY_NAME,
  AUTHOR_GIVEN_NAME,
  IDENTITY_URLS,
  PORTRAIT_ALT,
  SITE_URL,
  SOCIAL_LINKS,
} from "#lib/config.ts";
import { SITE_OWNER_PERSON_REF } from "#lib/seo/nodes.server.ts";

const ELECTRICITY_MAPS_ID = `${SITE_URL}/#electricity-maps`;
const IKEA_ID = `${SITE_URL}/#ikea`;
const HALMSTAD_UNIVERSITY_ID = `${SITE_URL}/#halmstad-university`;
const HAGANASSKOLAN_ID = `${SITE_URL}/#haganasskolan`;

export const electricityMaps = createOrganizationSchema({
  "@id": ELECTRICITY_MAPS_ID,
  name: "Electricity Maps",
  alternateName: ["ElectricityMap", "EMap", "EMaps"],
  url: "https://www.electricitymaps.com",
  description: "The world's most comprehensive electricity data platform",
  location: createPlaceSchema("Copenhagen", "DK"),
  sameAs: [
    "https://www.wikidata.org/wiki/Q109023297",
    "https://www.linkedin.com/company/electricitymaps/",
  ],
});

const ikea = createOrganizationSchema({
  "@id": IKEA_ID,
  name: "IKEA",
  url: "https://www.ikea.com",
  location: createPlaceSchema("Älmhult", "SE"),
  sameAs: ["https://www.wikidata.org/wiki/Q54078"],
});

const hh = createCollegeOrUniversitySchema({
  "@id": HALMSTAD_UNIVERSITY_ID,
  name: "Halmstad University",
  url: "https://www.hh.se",
  location: createPlaceSchema("Halmstad", "SE"),
  sameAs: [
    "https://www.wikidata.org/wiki/Q502842",
    "https://www.linkedin.com/school/h%C3%B6gskolan-i-halmstad/",
  ],
});

const haganasskolan = createHighSchoolSchema({
  "@id": HAGANASSKOLAN_ID,
  name: "Haganässkolan",
  location: createPlaceSchema("Älmhult", "SE"),
  sameAs: ["https://www.wikidata.org/wiki/Q89791742"],
});

export const PROFILE_DATE_CREATED = new Date("2026-03-20").toISOString();
export const PROFILE_DATE_MODIFIED = new Date("2026-12-23").toISOString();

export const PORTRAIT_ID = `${SITE_URL}/#portrait`;

export const siteOwnerPerson = createPersonSchema({
  ...SITE_OWNER_PERSON_REF,
  mainEntityOfPage: { "@id": `${SITE_URL}/about` },
  alternateName: "VIKTORVAV99",
  givenName: AUTHOR_GIVEN_NAME,
  familyName: AUTHOR_FAMILY_NAME,
  image: createImageObjectSchema({
    "@id": PORTRAIT_ID,
    contentUrl: `${SITE_URL}${portrait}`,
    width: "512 px",
    height: "512 px",
    description: PORTRAIT_ALT,
  }),
  homeLocation: createPlaceSchema("Malmö", "SE"),
  birthPlace: createCountrySchema("Sweden"),
  jobTitle: "Software Engineer",
  description:
    "Software Engineer at Electricity Maps, the world's most comprehensive electricity data platform. BSc in Digital Design and Innovation from Halmstad University.",
  knowsLanguage: ["English", "Swedish"],
  knowsAbout: [
    "Software Engineering",
    "Web Development",
    "SvelteKit",
    "React",
    "TypeScript",
    "Python",
    "Apache Airflow",
    "Apache Beam",
    "Data Visualization",
    "Data Engineering",
    "Structured Data",
    "Search Engine Optimization",
    "Open Source Software",
  ],
  worksFor: [
    createEmployeeRoleSchema({
      roleName: "Software Engineer",
      startDate: "2025-07",
      worksFor: electricityMaps,
    }),
    createEmployeeRoleSchema({
      roleName: "Open Source Community Engineer",
      startDate: "2022-12",
      endDate: "2025-06",
      worksFor: createNodeRef(ELECTRICITY_MAPS_ID),
    }),
    createEmployeeRoleSchema({
      roleName: "FOOD Co-Worker",
      startDate: "2022-06",
      endDate: "2023-01",
      worksFor: ikea,
    }),
    createEmployeeRoleSchema({
      roleName: "FOOD Co-Worker",
      startDate: "2019-06",
      endDate: "2019-08",
      worksFor: createNodeRef(IKEA_ID),
    }),
  ],
  alumniOf: [hh, haganasskolan],
  hasCredential: [
    createEducationalCredentialSchema({
      name: "Bachelor of Science in Digital Design and Innovation",
      credentialCategory: createDefinedTermSchema({ name: "Degree", termCode: "BSc" }),
      educationalLevel: "Bachelor",
      datePublished: "2025-06",
      recognizedBy: createNodeRef(HALMSTAD_UNIVERSITY_ID),
    }),
    createEducationalCredentialSchema({
      name: "High School Diploma in Information and Media Technology",
      credentialCategory: createDefinedTermSchema({ name: "High School Diploma" }),
      educationalLevel: "Upper secondary",
      datePublished: "2020-06",
      recognizedBy: createNodeRef(HAGANASSKOLAN_ID),
    }),
  ],
  sameAs: [...SOCIAL_LINKS.map((social) => social.href), ...IDENTITY_URLS],
});
