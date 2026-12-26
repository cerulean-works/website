import { CASTOR_PAPER_URL } from "../consts";

export interface Work {
    title: string;
    description: string;
    href: string;
    /** A square photograph. Without one the card shows an empty panel. */
    image?: string;
    imageAlt?: string;
    /** Id of the post whose words the photograph turns into. */
    post?: string;
}

const github = (repository: string) =>
    `https://github.com/cerulean-works/${repository}`;

/** The homepage's work cards, in order. Add a record to add a card. */
export const WORKS: Work[] = [
    {
        title: "Flock",
        description: "An all in one system for model development",
        href: github("flock"),
        image: "/images/blog_thumbnails/flock.webp",
        imageAlt:
            "Seagulls flying together across a blue sky with white clouds",
        post: "optimizer-dynamics",
    },
    {
        title: "Nest",
        description: "Python-native HPC execution platform for Slurm",
        href: github("nest"),
        image: "/images/blog_thumbnails/nest.webp",
        imageAlt:
            "Steel cables meeting a curved beam against blue sky and cloud",
        post: "new-skies",
    },
    {
        title: "Fellowship",
        description:
            "Our approach to training the next generation of researchers",
        href: "/blog/fellowship",
        image: "/images/blog_thumbnails/fellowship.webp",
        imageAlt: "A dandelion seed head on its stem against a clear blue sky",
        post: "fellowship",
    },
    {
        title: "Castor",
        description: "Evaluating language model safety from pretraining",
        href: CASTOR_PAPER_URL,
        image: "/images/blog_thumbnails/castor.webp",
        imageAlt: "A white radio telescope dish pointed at a blue sky",
        post: "castor",
    },
];
