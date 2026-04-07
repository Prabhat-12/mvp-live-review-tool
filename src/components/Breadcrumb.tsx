import React from "react";
import { useNavigate } from "react-router-dom";

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb = ({ items }: BreadcrumbProps): JSX.Element => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2 text-sm [font-family:'Inter',Helvetica]">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {item.path ? (
            <button
              onClick={() => navigate(item.path)}
              className="text-[#00000080] hover:text-[#FDB022] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ) : (
            <span className={index === items.length - 1 ? "text-black" : "text-[#00000080]"}>
              {item.label}
            </span>
          )}
          {index < items.length - 1 && <span className="text-[#00000080]">{">"}</span>}
        </React.Fragment>
      ))}
    </div>
  );
};
