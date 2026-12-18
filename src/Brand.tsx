/**
 * YOKA STORE brand mark: the seal.
 * Two petals meeting at a point inside a thin circle. Single colour, so it
 * inherits `currentColor` and works on cream and on plum.
 */
export function BrandSeal({ size = 40 }: { size?: number }) {
    return (
        <svg
            className="yoka-seal"
            width={size}
            height={size}
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
        >
            <circle cx="50" cy="50" r="46" />
            <path d="M50 74Q25 52 24 24Q45 42 50 74Z" />
            <path d="M50 74Q75 52 76 24Q55 42 50 74Z" />
        </svg>
    );
}
