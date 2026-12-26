import { getBlogPosts } from "../lib/blog";
import { getSkyPost } from "../lib/sky-text";

/** The published words the homepage sky is set in, fetched after first paint. */
export async function GET() {
    const posts = await getBlogPosts({ includeDrafts: false });
    return Response.json(posts.map(getSkyPost));
}
