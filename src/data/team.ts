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
    /** Three to five selected experiences, drawn from the member's own CV. */
    highlights: string[];
    /** Only links that have been provided or verified. */
    links?: TeamMemberLink[];
}

// Rendered in this order. Portraits are user-supplied photographs, cropped to 4:5.
export const TEAM_MEMBERS: TeamMember[] = [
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
        highlights: [
            "Primary in-person instructor for NYCU’s undergraduate Introduction to High-Performance Computing course in spring 2026, lecturing on computer architecture, parallel programming, performance tuning, and GPU programming with CUDA.",
            "Led hands-on HPC training at NYCU covering Linux, cluster networking, and infrastructure automation.",
            "Developed experimental education platforms in Go to support academic research at NYCU.",
            "Founded the NYCU Software Development Club in 2024, serving as its first president and as infrastructure team chair and HPC team host through 2026.",
        ],
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/kuan-wei-lee-99b53a217/",
            },
        ],
    },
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
        highlights: [
            "Works on vision-language model training, including multimodal-aware sequence packing, and on OCR for low-resource languages.",
            "Previously an LLM research assistant at NYCU’s Institute of Education, building an agentic LLM system and an LLM-as-a-judge evaluation pipeline.",
            "Previously a research intern on the TAIDE project, benchmarking decoding strategies across LLM families.",
            "First author of an AAAI 2024 student abstract on evaluating LLM explanations and a paper at the IJCAI 2023 Symposium on Advances and Open Problems in Large Language Models.",
            "Studies computer science at NYCU.",
        ],
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/mtkuo/",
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
        highlights: [
            "Researches LLM safety and its relationship to interpretability, along with retrieval-augmented generation and adversarial training.",
            "Researcher in the LLM Safety & Applications lab advised by Prof. Tzong-Han Tsai at National Central University since 2023.",
            "AI research intern at CyCraft Technology since 2025, studying the divergence between model safety and interpretability.",
            "First author of FORTRESS, a tuning-free retrieval ensemble for LLM safety, in TMLR.",
            "First author of the PATCH dataset for Traditional Chinese safety classifiers at ISCSLP 2026; an earlier version appeared at the EACL 2026 Student Research Workshop.",
        ],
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
