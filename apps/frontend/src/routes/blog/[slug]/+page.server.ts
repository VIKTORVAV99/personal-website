import type { PageServerLoadEvent } from "./$types";

import { loadPost } from "./post";

export const load = async ({ params }: PageServerLoadEvent) => loadPost(params.slug);
