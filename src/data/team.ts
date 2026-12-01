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
    /** A short third-person biography (about 80–100 words) from the member's own CV. */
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
        bio: "At Datalab, Andrew works on vision-language model training, including multimodal-aware sequence packing, and on OCR for low-resource languages. He was previously an LLM research assistant at NYCU’s Institute of Education, building an agentic LLM system and an LLM-as-a-judge evaluation pipeline, and a research intern on the TAIDE project, benchmarking decoding strategies across LLM families. He is first author of an AAAI 2024 student abstract on evaluating LLM explanations and a paper at the IJCAI 2023 Symposium on Advances and Open Problems in Large Language Models. He is also studying computer science at NYCU.",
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
        affiliation: "B.S. in Computer Science, NYCU",
        portrait: {
            src: "/images/team/wayne-lee.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Wayne Lee",
        },
        bio: "Wayne’s background is in high-performance computing education and infrastructure. In spring 2026 he was the primary in-person instructor for NYCU’s undergraduate Introduction to High-Performance Computing course, lecturing on computer architecture, parallel programming, performance tuning, and GPU programming with CUDA. As a software engineer at NYCU, he developed experimental education platforms in Go to support academic research. In 2024 he founded the NYCU Software Development Club, serving as its first president and as infrastructure team chair and HPC team host through 2026, and taught its GPU programming training program.",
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
        affiliation: "NTU Computer Science and Information Engineering (CSIE)",
        portrait: {
            src: "/images/team/harry-chang.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Harry Chang",
        },
        bio: "Harry’s research focuses on LLM safety and its relationship to interpretability, along with retrieval-augmented generation and adversarial training. Since 2023 he has been a researcher in the LLM Safety & Applications lab advised by Prof. Tzong-Han Tsai at National Central University, and since 2025 an AI research intern at CyCraft Technology, where he studies the divergence between model safety and interpretability. He is first author of FORTRESS, a tuning-free retrieval ensemble for LLM safety, in TMLR, and of the PATCH dataset for Traditional Chinese safety classifiers at ISCSLP 2026, an earlier version of which appeared at the EACL 2026 Student Research Workshop.",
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
