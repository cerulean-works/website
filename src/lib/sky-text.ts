import { getPostHref, type BlogPost } from "./blog";

export interface SkyPost {
    id: string;
    title: string;
    href: string;
    sentences: string[];
}

/** Enough prose to fill a large screen without repeating often. */
const MAX_CHARACTERS = 26000;
const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

/**
 * The post's running prose as whole sentences. Headings, figures, tables, math,
 * and components are left out, so what the sky shows is what the post says.
 */
export function getSkyPost(post: BlogPost): SkyPost {
    const blocks = (post.body ?? "")
        .replace(/```[\s\S]*?```/g, "\n\n")
        .replace(/\$\$[\s\S]*?\$\$/g, "\n\n")
        .replace(/<Sidenote[\s\S]*?\/>/g, "")
        .replace(/<a\s[^>]*>([\s\S]*?)<\/a>/g, "$1")
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter((block) => !/^(?:[<#|{>]|import\s|export\s|---)/.test(block))
        .flatMap((block) => block.split(/\n(?=(?:[-*]|\d+\.)\s)/));

    const sentences: string[] = [];
    let characters = 0;
    for (const block of blocks) {
        const prose = block
            .replace(/^(?:[-*]|\d+\.)\s+/, "")
            .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
            .replace(/[*_`]/g, "")
            .replace(/\s+/g, " ");
        for (const { segment } of segmenter.segment(prose)) {
            const sentence = segment.trim();
            // Leftover markup or math means the sentence is not plain prose.
            if (sentence.length < 24 || /[<>{}$|\\]/.test(sentence)) continue;
            if (characters > MAX_CHARACTERS) break;
            sentences.push(sentence);
            characters += sentence.length;
        }
    }

    return {
        id: post.id,
        title: post.data.title,
        href: getPostHref(post),
        sentences,
    };
}
