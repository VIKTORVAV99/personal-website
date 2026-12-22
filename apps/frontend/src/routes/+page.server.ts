import { createSoftwareSourceCodeSchema, createWebSiteSchema } from "structured-data-generators";

import { getAllPosts } from "#lib/blog.server.ts";
import { SITE_URL, SITE_DESCRIPTION, SITE_AUTHOR, REPO_URL, LICENSE_URL } from "#lib/config.ts";
import { SITE_OWNER_PERSON_REF, SITE_WEBSITE_REF } from "#lib/seo/index.ts";
import { siteOwnerPerson } from "#lib/seo/person.ts";

import type { PageServerLoad } from "./$types";

const structuredData = [
  createWebSiteSchema({
    inLanguage: "en",
    "@id": SITE_WEBSITE_REF["@id"],
    name: SITE_AUTHOR,
    alternateName: "viktor.andersson.tech",
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    author: SITE_OWNER_PERSON_REF,
    publisher: SITE_OWNER_PERSON_REF,
  }),
  siteOwnerPerson,
  createSoftwareSourceCodeSchema({
    name: "personal-website",
    codeRepository: REPO_URL,
    programmingLanguage: ["TypeScript", "Svelte"],
    author: SITE_OWNER_PERSON_REF,
    license: LICENSE_URL,
  }),
];

const blogPosts = getAllPosts()
  .slice(0, 5)
  .map((post) => ({ slug: post.slug, title: post.title }));

export const load = (() => ({
  structuredData,
  blogPosts,
})) satisfies PageServerLoad;
