import React from "react";
import { NavLink } from "react-router";
import { type LucideIcon } from "lucide-react";

interface ButtonProps {
    icon: LucideIcon;
    label: string;
    path: string;
}

const TabButtons = ({ icon: Icon, label, path }: ButtonProps): React.JSX.Element => {
    return (
        <NavLink
            to={path}
            className={({ isActive }) =>
                `group flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-3.5 px-2.5 py-2 lg:px-4 lg:py-3 rounded-xl lg:rounded-2xl transition-all duration-200 flex-1 lg:flex-initial min-w-0 ${isActive
                    ? "bg-gradient-to-b lg:bg-gradient-to-r from-gradient_1 to-gradient_2 text-text_primary shadow-md shadow-gradient_1/40"
                    : "text-text_label hover:bg-container hover:text-text_primary"
                }`
            }
        >
            {({ isActive }) => (
                <>
                    <Icon
                        size={22}
                        className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${isActive ? "text-text_primary" : "text-text_label group-hover:text-text_primary"
                            }`}
                    />
                    <span
                        className={`text-[11px] sm:text-xs lg:text-sm font-medium truncate ${isActive ? "text-text_primary font-semibold" : "text-text_label group-hover:text-text_primary"
                            }`}
                    >
                        {label}
                    </span>
                </>
            )}
        </NavLink>
    );
};

export default TabButtons;