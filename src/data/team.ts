export interface TeamMemberLink {
    label: string;
    href: string;
    /** Accessible name; defaults to "<name> on <label>". */
    ariaLabel?: string;
}

/** An inline link inside a biography. */
export interface TeamBioLink {
    text: string;
    href: string;
}

export interface TeamMember {
    /** Stable identifier, also used as the profile's anchor. */
    id: string;
    name: string;
    /** Full given name, shown after the display name when it differs. */
    fullName?: string;
    /** Organizational role at Cerulean; omit when none has been assigned. */
    role?: string;
    portrait: {
        src: string;
        width: number;
        height: number;
        alt: string;
        /** CSS object-position, for when the 4:5 frame needs a nudge. */
        position?: string;
    };
    /** A short third-person biography; mix in links as { text, href } parts. */
    bio: string | (string | TeamBioLink)[];
    /** Only links that have been provided or verified. */
    links?: TeamMemberLink[];
}

// Rendered in this order. Portraits are user-supplied photographs, cropped to 4:5.
export const TEAM_MEMBERS: TeamMember[] = [
    {
        id: "andrew-kuo",
        name: "Andrew Kuo",
        role: "Co-Founder",
        portrait: {
            src: "/images/team/andrew-kuo.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Andrew Kuo",
        },
        bio: "Andrew is interested in building efficient, open language models. Currently a research engineer at Datalab, his work focuses on vision-language models. His research journey began in high school, with papers on language models’ reasoning and explainability, alongside representing Taiwan at the inaugural International Olympiad in Artificial Intelligence. After enrolling in computer science at National Yang Ming Chiao Tung University, Andrew took leave to join Datalab. Beyond research, Andrew founded CommonGround, a discussion platform aimed at bridging the divides deepened by traditional social media. He also actively participates in Taiwan’s open source communities, including COSCUP and SITCON, as a speaker and contributor.",
        links: [
            {
                label: "Website",
                href: "https://kuo.is",
                ariaLabel: "Andrew's website",
            },
        ],
    },
    {
        id: "wayne-lee",
        name: "Wayne Lee",
        fullName: "Kuan-Wei Lee",
        role: "Co-Founder",
        portrait: {
            src: "/images/team/wayne-lee.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Wayne Lee",
        },
        bio: [
            "Wayne focuses on HPC, distributed systems, and computing infrastructure. While at ",
            {
                text: "NYCU",
                href: "https://www.nycu.edu.tw/nycu/en/index",
            },
            " (National Yang Ming Chiao Tung University), he was dedicated to advancing the campus technical ecosystem and cultivating talent. In 2024, he founded NYCU SDC (NYCU Software Development Club), which engaged over 300 participants in its first year. Through the club, he led core sessions for ",
            {
                text: "AMD × NYCU SDC GPU Programming",
                href: "https://sdc-nycu.notion.site/113-2-AMD-x-NYCU-SDC-GPU-Programming-1c17dadd80408015885aca986d17d772",
            },
            ", established NYCU’s first HPC team dedicated to long-term development, and formed NYCU Polaris and NYCU Bistella for HPC competitions. Additionally, he served as the primary instructor for the CS elective ",
            {
                text: "Introduction to High-Performance Computing",
                href: "https://sdc-nycu.notion.site/114-2-Introduction-to-HPC-29a7dadd80408093806df0a00e9c51b0",
            },
            ", independently designing the curriculum and bringing in the Taiwania-2 supercomputer for hands-on practice with compute sponsored by ",
            {
                text: "NCHC",
                href: "https://www.nchc.org.tw/",
            },
            " (National Center for High-Performance Computing). For these contributions, he received NYCU’s 2026 Student Outstanding Contribution Award. At Cerulean, he works on pretraining LLMs from scratch on ",
            {
                text: "Nano4",
                href: "https://www.nchc.org.tw/Page?itemid=58&mid=",
            },
            ", NCHC’s H200 supercomputer.",
        ],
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
        role: "Co-Founder",
        portrait: {
            src: "/images/team/harry-chang.webp",
            width: 800,
            height: 1000,
            alt: "Portrait of Harry Chang",
        },
        bio: "Harry works on LLM safety and how pretraining shapes it, mostly by finding where models break, and why. At Cerulean, his work spans data, evaluation, and design. He first-authored CASTOR, a 150-model twin study of jailbreak vulnerability across pretraining runs; FORTRESS (TMLR), a training-free safety system; and PATCH (ISCSLP), a Traditional Chinese safety dataset. Outside Cerulean, he researches interpretability and agent safety at CyCraft Technology and taught at AIS3 and SITCON Camp.",
        links: [
            {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/chi-wei-chang-928408375/",
            },
            {
                label: "Website",
                href: "https://www.harrychang.me",
                ariaLabel: "Harry’s website",
            },
        ],
    },
];
