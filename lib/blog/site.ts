// The posts this deployment shows: published posts, plus samples in preview mode only.
import { isPreviewMode } from "../preview.ts";
import { visiblePosts } from "./catalog.ts";
import { POSTS } from "./posts.ts";

export const SITE_POSTS = visiblePosts(POSTS, isPreviewMode);
