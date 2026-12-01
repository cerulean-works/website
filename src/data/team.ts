export interface TeamMemberLink {
    label: string;
    href: string;
    /** Accessible name; defaults to "<name> on <label>". */
    ariaLabel?: string;
}

export interface TeamMember {
    /** Stable identifier, also used as the profile's anchor. */
    id: string;
    name: string;
    /** Organizational role at Cerulean; omit when none has been assigned. */
    role?: string;
    /** Professional or academic affiliation, kept separate from the role. */
    affiliation: string;
    portrait: {
        src: string;
        width: number;
        height: number;
        alt: string;
        /** CSS object-position, for when the 4:5 frame needs a nudge. */
        position?: string;
    };
    /** A short third-person biography: three or four sentences, about 50–75 words. */
    bio: string;
    /** Only links that have been provided or verified. */
    links?: TeamMemberLink[];
}

// Rendered in this order. Portraits are user-supplied photographs, cropped to 4:5.
export const TEAM_MEMBERS: TeamMember[] = [
    {
        id: "andrew-kuo",
        name: "Andrew Kuo",
        role: "Co-Founder",
        affiliation: "Research Engineer at Datalab",
        portrait: {
            src: "/images/team/andrew-kuo.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Andrew Kuo",
        },
        bio:
            "Andrew is interested in what it takes to train language models efficiently, and in checking whether their reasoning holds up. At Datalab, he trains vision-language models, working on multimodal sequence packing and OCR for low-resource languages. His published work looks at how LLMs handle formal reasoning and how faithful their explanations really are. A computer science undergraduate at National Yang Ming Chiao Tung University in Taiwan, he gives talks at COSCUP, MOPCON, and SITCON on topics like sub-2-bit models.",
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/mtkuo/",
            },
        ],
    },
    {
        id: "wayne-lee",
        name: "Wayne Lee",
        role: "Co-Founder",
        affiliation:
            "B.S. in Computer Science, National Yang Ming Chiao Tung University, Taiwan",
        portrait: {
            src: "/images/team/wayne-lee.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Wayne Lee",
        },
        bio:
            "Wayne focuses on high-performance computing, computing infrastructure, and HPC education. At National Yang Ming Chiao Tung University, he helped design and served as the primary instructor for the undergraduate Introduction to High-Performance Computing course, covering computer architecture, parallel programming, high-speed networking, performance optimization, and CUDA programming. He also designed and delivered hands-on HPC training in 2025. He founded the NYCU Software Development Club, where he led its infrastructure and HPC teams and taught GPU programming.",
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/kuan-wei-lee-99b53a217/",
            },
        ],
    },
    {
        id: "harry-chang",
        name: "Harry Chang",
        role: "Pilot Member",
        affiliation: "CSIE, National Taiwan University, Taiwan",
        portrait: {
            src: "/images/team/harry-chang.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Harry Chang",
        },
        bio:
            "Why do a model’s safety behavior and its internal representations disagree? Harry’s research on LLM safety and jailbreak robustness returns to that question. He is first author of FORTRESS, a tuning-free retrieval ensemble for LLM safety in TMLR, and of PATCH, a dataset for lightweight Traditional Chinese safety classifiers. He researches with Prof. Tzong-Han Tsai’s lab at National Central University, interns at CyCraft Technology, and teaches jailbreak and defense labs at AIS3 and SITCON Camp.",
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/chi-wei-chang-928408375/",
            },
            {
                label: "Website",
                href: "https://www.harrychang.me",
                ariaLabel: "Harry Chang’s website",
            },
        ],
    },
];
