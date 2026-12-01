export interface TeamMemberLink {
    label: string;
    href: string;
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
    achievements: string[];
    /** Only links that have been provided or verified. */
    links?: TeamMemberLink[];
}

// Rendered in this order. Portraits are user-supplied photographs, cropped to 4:5.
export const TEAM_MEMBERS: TeamMember[] = [
    {
        id: "wayne-lee",
        name: "Wayne Lee",
        role: "Co-Founder",
        affiliation: "NYCU Computer Science alumnus",
        portrait: {
            src: "/images/team/wayne-lee.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Wayne Lee",
        },
        achievements: [
            "Lead instructor of NYCU’s Introduction to High-Performance Computing course.",
            "Founded the NYCU Software Development Club (SDC).",
            "Runs SDC’s high-performance computing infrastructure.",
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
        achievements: [
            "First-author research at AAAI SA and IJCAI LLM.",
            "Represented Taiwan at the International Olympiad in Artificial Intelligence (IOAI).",
            "Youngest intern at TAIDE.",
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
        affiliation: "NTU Computer Science and Information Engineering (CSIE)",
        portrait: {
            src: "/images/team/harry-chang.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Harry Chang",
        },
        achievements: [
            "First-author research at TMLR and the EACL Student Research Workshop.",
            "Youngest intern at CyCraft.",
            "Ranked first in NTU’s special admissions.",
        ],
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/chi-wei-chang-928408375/",
            },
        ],
    },
];
