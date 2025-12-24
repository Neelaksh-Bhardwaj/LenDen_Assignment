import React from 'react';

type SVGProps = React.SVGProps<SVGSVGElement>;

const IconWrapper = (children: React.ReactNode, props?: SVGProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		{...props}
	>
		{children}
	</svg>
);

export const Shield = (props: SVGProps) => (
	IconWrapper(
		<path d="M12 2l8 4v6c0 5-3.6 9.7-8 11-4.4-1.3-8-6-8-11V6l8-4z" />,
		props
	)
);

export const Lock = (props: SVGProps) => (
	IconWrapper(
		<>
			<rect x="3" y="11" width="18" height="11" rx="2" />
			<path d="M7 11V7a5 5 0 0 1 10 0v4" />
		</>,
		props
	)
);

export const Key = (props: SVGProps) => (
	IconWrapper(<path d="M3 11a4 4 0 1 1 5.3 3.8L21 21l-2 2-4.7-4.7A4 4 0 1 1 3 11z" />, props)
);

export const CheckCircle2 = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
			<polyline points="22 4 12 14.01 9 11.01" />
		</>,
		props
	)
);

export const ArrowRight = (props: SVGProps) => (
	IconWrapper(<path d="M5 12h14M12 5l7 7-7 7" />, props)
);

export const ArrowLeft = (props: SVGProps) => (
	IconWrapper(<path d="M19 12H5M12 19l-7-7 7-7" />, props)
);

export const Database = (props: SVGProps) => (
	IconWrapper(
		<>
			<ellipse cx="12" cy="5" rx="9" ry="3" />
			<path d="M3 5v6c0 1.7 4 3 9 3s9-1.3 9-3V5" />
			<path d="M3 11v6c0 1.7 4 3 9 3s9-1.3 9-3v-6" />
		</>,
		props
	)
);

export const Zap = (props: SVGProps) => (
	IconWrapper(<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />, props)
);

export const Mail = (props: SVGProps) => (
	IconWrapper(<path d="M4 4h16v16H4z M22 6l-10 7L2 6" />, props)
);

export const User = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
			<circle cx="12" cy="7" r="4" />
		</>,
		props
	)
);

export const Eye = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
			<circle cx="12" cy="12" r="3" />
		</>,
		props
	)
);

export const EyeOff = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.41 21.41 0 0 1 5.06-6.94" />
			<path d="M1 1l22 22" />
		</>,
		props
	)
);

export const Check = (props: SVGProps) => (
	IconWrapper(<path d="M20 6L9 17l-5-5" />, props)
);

export const ChevronRight = (props: SVGProps) => (
	IconWrapper(<path d="M9 18l6-6-6-6" />, props)
);

export const ChevronLeft = (props: SVGProps) => (
	IconWrapper(<path d="M15 18l-6-6 6-6" />, props)
);

export const ChevronDown = (props: SVGProps) => (
	IconWrapper(<path d="M6 9l6 6 6-6" />, props)
);

export const ChevronUp = (props: SVGProps) => (
	IconWrapper(<path d="M6 15l6-6 6 6" />, props)
);

export const Circle = (props: SVGProps) => (
	IconWrapper(<circle cx="12" cy="12" r="10" />, props)
);

export const X = (props: SVGProps) => (
	IconWrapper(<path d="M18 6L6 18M6 6l12 12" />, props)
);

export const PanelLeft = (props: SVGProps) => (
	IconWrapper(
		<>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<path d="M9 3v18" />
		</>,
		props
	)
);

export const Search = (props: SVGProps) => (
	IconWrapper(
		<>
			<circle cx="11" cy="11" r="6" />
			<path d="M21 21l-4.35-4.35" />
		</>,
		props
	)
);

export const MoreHorizontal = (props: SVGProps) => (
	IconWrapper(
		<>
			<circle cx="12" cy="12" r="1" />
			<circle cx="19" cy="12" r="1" />
			<circle cx="5" cy="12" r="1" />
		</>,
		props
	)
);

export const GripVertical = (props: SVGProps) => (
	IconWrapper(
		<>
			<circle cx="12" cy="6" r="1" />
			<circle cx="12" cy="12" r="1" />
			<circle cx="12" cy="18" r="1" />
		</>,
		props
	)
);

export const Dot = (props: SVGProps) => (
	IconWrapper(<circle cx="12" cy="12" r="2" />, props)
);

export const Phone = (props: SVGProps) => (
	IconWrapper(
		<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.07 4.18 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.72c.12 1.05.38 2.07.76 3.03" />,
		props
	)
);

export const Calendar = (props: SVGProps) => (
	IconWrapper(
		<>
			<rect x="3" y="4" width="18" height="18" rx="2" />
			<path d="M16 2v4M8 2v4M3 10h18" />
		</>,
		props
	)
);

export const MapPin = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M21 10c0 6-9 12-9 12s-9-6-9-12A9 9 0 0 1 21 10z" />
			<circle cx="12" cy="10" r="3" />
		</>,
		props
	)
);

export const LogOut = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
			<path d="M16 17l5-5-5-5" />
			<path d="M21 12H9" />
		</>,
		props
	)
);

export const AlertCircle = (props: SVGProps) => (
	IconWrapper(
		<>
			<circle cx="12" cy="12" r="10" />
			<line x1="12" y1="8" x2="12" y2="12" />
			<circle cx="12" cy="16" r="1" />
		</>,
		props
	)
);

export const Save = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
			<polyline points="17 21 17 13 7 13 7 21" />
		</>,
		props
	)
);

export const RefreshCw = (props: SVGProps) => (
	IconWrapper(
		<>
			<path d="M23 4v6h-6" />
			<path d="M1 20v-6h6" />
			<path d="M3.51 9a9 9 0 0 1 14.13-3.36" />
			<path d="M20.49 15a9 9 0 0 1-14.13 3.36" />
		</>,
		props
	)
);

export const CreditCard = (props: SVGProps) => (
	IconWrapper(
		<>
			<rect x="1" y="4" width="22" height="16" rx="2" />
			<line x1="1" y1="10" x2="23" y2="10" />
		</>,
		props
	)
);

export default {
	Shield,
	Lock,
	Key,
	CheckCircle2,
	ArrowRight,
	ArrowLeft,
	Database,
	Zap,
	Mail,
	User,
	Eye,
	EyeOff,
	Check,
	ChevronRight,
	ChevronLeft,
	ChevronDown,
	ChevronUp,
	Circle,
	X,
	PanelLeft,
	Search,
	MoreHorizontal,
	GripVertical,
	Dot,
};
