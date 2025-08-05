import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  ShoppingCart,
  Package,
  Factory,
  CreditCard,
  BarChart3,
  Calendar,
  CheckSquare,
  Users,
  FileText,
  Settings,
  ChevronRight,
  Menu,
  X,
  Star,
  Plus,
} from "lucide-react";
import logo from "../../Assets/logo.png";

const Sidebar = () => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  const sidebarStyles = {
    "--sidebar-collapsed-width": "64px",
    "--sidebar-expanded-width": "240px",
    "--submenu-width": "320px",
  };

  const menuItems = [
    {
      id: "home",
      icon: Home,
      label: "Home",
      hasSubmenu: false,
    },
    {
      id: "sales-purchase",
      icon: ShoppingCart,
      label: "Sales & Marketing",
      hasSubmenu: true,
      submenu: {
        title: "Sales & Purchase",
        description: "Sales and Purchase related documents and transactions.",
        exploreLink: "Explore Sales & Purchase",
        pages: [
          {
            icon: FileText,
            label: "Enquiry Overview",
            starred: true,
          },
          { icon: FileText, label: "BOM overview", starred: true },
          { icon: BarChart3, label: "Quotation overview", starred: true },
          { icon: FileText, label: "All Documents", starred: true },
          { icon: FileText, label: "All Reminders", starred: true },
        ],
        actions: [
          {
            icon: FileText,
            label: "Register an enquiry request",
            starred: true,
          },
          { icon: FileText, label: "Review enquiry request", starred: true },
          { icon: FileText, label: "Create Invoice", starred: true },
          { icon: FileText, label: "Create  Quotation", starred: true },
        ],
      },
    },
    {
      id: "inventory",
      icon: Package,
      label: "Inventory",
      hasSubmenu: true,
      submenu: {
        title: "Inventory",
        description: "Manage your inventory and stock levels.",
        exploreLink: "Explore Inventory",
        pages: [
          { icon: Package, label: "Stock Overview", starred: true },
          { icon: Package, label: "Product Catalog", starred: true },
          { icon: BarChart3, label: "Stock Reports", starred: true },
        ],
        actions: [
          { icon: Package, label: "Add New Product", starred: true },
          { icon: Package, label: "Stock Adjustment", starred: true },
        ],
      },
    },
    {
      id: "production",
      icon: Factory,
      label: "Production",
      hasSubmenu: true,
      submenu: {
        title: "Production",
        description: "Production planning and management.",
        exploreLink: "Explore Production",
        pages: [
          { icon: Factory, label: "Production Orders", starred: true },
          { icon: Calendar, label: "Production Schedule", starred: true },
        ],
        actions: [
          { icon: Factory, label: "Create Production Order", starred: true },
        ],
      },
    },
    {
      id: "payments",
      icon: CreditCard,
      label: "Payments",
      hasSubmenu: true,
      submenu: {
        title: "Payments",
        description: "Payment tracking and management.",
        exploreLink: "Explore Payments",
        pages: [
          { icon: CreditCard, label: "Payment History", starred: true },
          { icon: CreditCard, label: "Pending Payments", starred: true },
        ],
        actions: [{ icon: CreditCard, label: "Record Payment", starred: true }],
      },
    },
    {
      id: "reports",
      icon: BarChart3,
      label: "Reports & Intelligence",
      hasSubmenu: true,
      submenu: {
        title: "Reports & Intelligence",
        description: "Business analytics and reporting.",
        exploreLink: "Explore Reports",
        pages: [
          { icon: BarChart3, label: "Sales Reports", starred: true },
          { icon: BarChart3, label: "Financial Reports", starred: true },
        ],
        actions: [{ icon: BarChart3, label: "Generate Report", starred: true }],
      },
    },
    {
      id: "resource-planning",
      icon: Calendar,
      label: "Resource planning",
      hasSubmenu: true,
      submenu: {
        title: "Resource Planning",
        description: "Resource allocation and planning.",
        exploreLink: "Explore Resource Planning",
        pages: [
          { icon: Calendar, label: "Resource Calendar", starred: true },
          { icon: Users, label: "Team Management", starred: true },
        ],
        actions: [
          { icon: Calendar, label: "Schedule Resource", starred: true },
        ],
      },
    },
    {
      id: "approvals",
      icon: CheckSquare,
      label: "Approvals",
      hasSubmenu: true,
      submenu: {
        title: "Approvals",
        description: "Approval workflows and requests.",
        exploreLink: "Explore Approvals",
        pages: [
          { icon: CheckSquare, label: "Pending Approvals", starred: true },
          { icon: CheckSquare, label: "Approval History", starred: true },
        ],
        actions: [
          {
            icon: CheckSquare,
            label: "Create Approval Request",
            starred: true,
          },
        ],
      },
    },
    {
      id: "accounting",
      icon: FileText,
      label: "Accounting Integration",
      hasSubmenu: true,
      submenu: {
        title: "Accounting Integration",
        description: "Accounting system integration.",
        exploreLink: "Explore Accounting",
        pages: [
          { icon: FileText, label: "Chart of Accounts", starred: true },
          { icon: FileText, label: "Journal Entries", starred: true },
        ],
        actions: [
          { icon: FileText, label: "Create Journal Entry", starred: true },
        ],
      },
    },
    {
      id: "buyers-suppliers",
      icon: Users,
      label: "Buyers & Suppliers",
      hasSubmenu: true,
      submenu: {
        title: "Buyers & Suppliers",
        description: "Manage your business relationships.",
        exploreLink: "Explore Buyers & Suppliers",
        pages: [
          { icon: Users, label: "Buyer Directory", starred: true },
          { icon: Users, label: "Supplier Directory", starred: true },
        ],
        actions: [{ icon: Users, label: "Add New Contact", starred: true }],
      },
    },
    {
      id: "task-dashboard",
      icon: CheckSquare,
      label: "Task Dashboard",
      hasSubmenu: true,
      submenu: {
        title: "Task Dashboard",
        description: "Task management and tracking.",
        exploreLink: "Explore Tasks",
        pages: [
          { icon: CheckSquare, label: "My Tasks", starred: true },
          { icon: CheckSquare, label: "Team Tasks", starred: true },
        ],
        actions: [{ icon: CheckSquare, label: "Create Task", starred: true }],
      },
    },
    {
      id: "settings",
      icon: Settings,
      label: "Settings",
      hasSubmenu: true,
      submenu: {
        title: "Settings",
        description: "System configuration and preferences.",
        exploreLink: "Explore Settings",
        pages: [
          { icon: Settings, label: "General Settings", starred: true },
          { icon: Settings, label: "User Management", starred: true },
        ],
        actions: [{ icon: Settings, label: "Configure System", starred: true }],
      },
    },
  ];

  const handleMenuClick = (item) => {
    if (item.hasSubmenu) {
      if (!isExpanded) {
        setIsExpanded(true);
        setActiveSubmenu(item.id);
      } else if (activeSubmenu === item.id) {
        setActiveSubmenu(null);
      } else {
        setActiveSubmenu(item.id);
      }
    } else {
      if (item.id === "home") {
        navigate("/dashboard");
      }
      if (!isExpanded) {
        setIsExpanded(true);
      }
    }
  };

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      setActiveSubmenu(null);
    }
  };

  const closeSubmenu = () => {
    setActiveSubmenu(null);
  };

  const createMenuItem = (item) => {
    const IconComponent = item.icon;
    const isActive = activeSubmenu === item.id;
    const isHovered = hoveredItem === item.id;

    return (
      <div key={item.id} className="mb-1">
        <button
          onClick={() => handleMenuClick(item)}
          onMouseEnter={() => setHoveredItem(item.id)}
          onMouseLeave={() => setHoveredItem(null)}
          className={`menu-item w-100 d-flex align-items-center px-3 py-3 text-start rounded-lg position-relative overflow-hidden ${
            isActive
              ? "bg-gradient-teal shadow-lg scale-105 glow-effect"
              : isHovered
              ? "bg-gray-700 scale-102 shadow"
              : ""
          }`}
          style={{
            border: "none",
            backgroundColor: isActive
              ? "transparent"
              : isHovered
              ? "var(--gray-700)"
              : "transparent",
            transition: "all 0.3s ease",
            transform: isActive
              ? "scale(1.05)"
              : isHovered
              ? "scale(1.02)"
              : "scale(1)",
          }}
        >
          <div
            className={`position-absolute inset-0 bg-gradient-teal opacity-0 ${
              isHovered && !isActive ? "shimmer-effect animate-shimmer" : ""
            }`}
            style={{
              opacity: isHovered && !isActive ? 0.3 : 0,
              transition: "opacity 0.3s ease",
            }}
          />

          <IconComponent
            size={20}
            className={`flex-shrink-0 z-10 ${
              isActive
                ? "text-white animate-bounce-in"
                : isHovered
                ? "text-teal-400 scale-110"
                : "text-gray-300"
            }`}
            style={{
              transition: "all 0.3s ease",
              transform: isActive
                ? "scale(1)"
                : isHovered
                ? "scale(1.1)"
                : "scale(1)",
            }}
          />

          {isExpanded && (
            <>
              <span
                className={`ms-3 text-sm fw-medium z-10 ${
                  isActive
                    ? "text-white"
                    : isHovered
                    ? "text-white"
                    : "text-gray-200"
                }`}
                style={{ transition: "all 0.3s ease" }}
              >
                {item.label}
              </span>

              {item.hasSubmenu && (
                <ChevronRight
                  size={16}
                  className={`ms-auto z-10 ${
                    isActive
                      ? "rotate-90 text-white"
                      : isHovered
                      ? "text-teal-400 rotate-45"
                      : "text-gray-400"
                  }`}
                  style={{
                    transition: "all 0.3s ease",
                    transform: isActive
                      ? "rotate(90deg)"
                      : isHovered
                      ? "rotate(45deg) translateX(0.25rem)"
                      : "rotate(0deg)",
                  }}
                />
              )}
            </>
          )}

          {isActive && (
            <div
              className="position-absolute start-0 top-0 bottom-0 animate-fade-in"
              style={{
                width: "4px",
                backgroundColor: "white",
                borderRadius: "0 2px 2px 0",
              }}
            />
          )}

          {isHovered && !isActive && (
            <div
              className="position-absolute start-0 top-0 bottom-0"
              style={{
                width: "2px",
                backgroundColor: "var(--teal-400)",
                borderRadius: "0 2px 2px 0",
                transition: "all 0.3s ease",
              }}
            />
          )}
        </button>
      </div>
    );
  };

  const createSubmenuPage = (page, index) => {
    const PageIcon = page.icon;
    return (
      <div
        key={index}
        className="d-flex align-items-center p-3 rounded-lg text-decoration-none position-relative overflow-hidden animate-fade-in-up"
        style={{
          animationDelay: `${index * 50}ms`,
          transition: "all 0.3s ease",
          color: "var(--gray-200)",
          cursor: "pointer",
        }}
        onClick={() => {
          if (page.label === "Enquiry Overview") {
            navigate("/enquiryOverview");
            // handleToggle();
          } else if (page.label === "home") {
            navigate("/dashboard");
          } else if (page.onClick) {
            page.onClick();
          }
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "var(--gray-800)";
          e.target.style.color = "white";
          const pageIcon = e.target.querySelector(".page-icon");
          const pageText = e.target.querySelector(".page-text");
          const pageChevron = e.target.querySelector(".page-chevron");
          if (pageIcon) pageIcon.style.transform = "scale(1.1) rotate(12deg)";
          if (pageText) pageText.style.transform = "translateX(0.25rem)";
          if (pageChevron) {
            pageChevron.style.opacity = "1";
            pageChevron.style.transform = "translateX(0.5rem)";
          }
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "transparent";
          e.target.style.color = "var(--gray-200)";
          const pageIcon = e.target.querySelector(".page-icon");
          const pageText = e.target.querySelector(".page-text");
          const pageChevron = e.target.querySelector(".page-chevron");
          if (pageIcon) pageIcon.style.transform = "scale(1) rotate(0deg)";
          if (pageText) pageText.style.transform = "translateX(0)";
          if (pageChevron) {
            pageChevron.style.opacity = "0";
            pageChevron.style.transform = "translateX(0)";
          }
        }}
      >
        <PageIcon
          size={16}
          className="text-teal-400 page-icon z-10"
          style={{ transition: "all 0.3s ease" }}
        />
        <span
          className="text-sm flex-1 ms-3 page-text z-10"
          style={{ transition: "all 0.3s ease" }}
        >
          {page.label}
        </span>
        {page.starred && (
          <Star
            size={12}
            className="text-yellow-400 fill-current animate-pulse z-10 me-2"
          />
        )}
        <ChevronRight
          size={12}
          className="text-gray-500 page-chevron z-10"
          style={{
            opacity: 0,
            transition: "all 0.3s ease",
          }}
        />
      </div>
    );
  };

  const createSubmenuAction = (action, index) => {
    const ActionIcon = action.icon;
    return (
      <a
        key={index}
        className="d-flex align-items-center p-3 rounded-lg text-decoration-none position-relative overflow-hidden animate-fade-in-up"
        style={{
          animationDelay: `${(index + 5) * 50}ms`,
          transition: "all 0.3s ease",
          color: "var(--gray-200)",
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "var(--gray-800)";
          e.target.style.color = "white";
          const actionPlus = e.target.querySelector(".action-plus");
          const actionIcon = e.target.querySelector(".action-icon");
          const actionText = e.target.querySelector(".action-text");
          if (actionPlus)
            actionPlus.style.transform = "scale(1.1) rotate(180deg)";
          if (actionIcon)
            actionIcon.style.transform = "scale(1.1) rotate(12deg)";
          if (actionText) actionText.style.transform = "translateX(0.25rem)";
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "transparent";
          e.target.style.color = "var(--gray-200)";
          const actionPlus = e.target.querySelector(".action-plus");
          const actionIcon = e.target.querySelector(".action-icon");
          const actionText = e.target.querySelector(".action-text");
          if (actionPlus) actionPlus.style.transform = "scale(1) rotate(0deg)";
          if (actionIcon) actionIcon.style.transform = "scale(1) rotate(0deg)";
          if (actionText) actionText.style.transform = "translateX(0)";
        }}
      >
        <div
          className="w-5 h-5 bg-green-500 rounded-full d-flex align-items-center justify-content-center action-plus z-10 glow-effect me-3"
          style={{
            transition: "all 0.3s ease",
            backgroundColor: "var(--green-500)",
          }}
        >
          <Plus size={12} className="text-white" />
        </div>
        <ActionIcon
          size={16}
          className="text-green-400 action-icon z-10 me-3"
          style={{ transition: "all 0.3s ease" }}
        />
        <span
          className="text-sm flex-1 action-text z-10"
          style={{ transition: "all 0.3s ease" }}
        >
          {action.label}
        </span>
        {action.starred && (
          <Star
            size={12}
            className="text-yellow-400 fill-current animate-pulse z-10"
          />
        )}
      </a>
    );
  };

  return (
    <div
      className="d-flex min-vh-100 bg-gradient-primary"
      style={sidebarStyles}
    >
      {/* Mobile Overlay - Now works for both mobile and desktop */}
      {isExpanded && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          onClick={() => {
            setIsExpanded(false);
            setActiveSubmenu(null);
          }}
          onTouchEnd={() => {
            setIsExpanded(false);
            setActiveSubmenu(null);
          }}
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            zIndex: 999,
            backdropFilter: "blur(2px)",
          }}
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
        />
      )}

      {/* Main Sidebar */}
      <div
        className={`sidebar-container ${
          isExpanded ? "sidebar-expanded" : "sidebar-collapsed"
        } position-absolute top-0 bottom-0 start-0 d-lg-block`}
        style={{
          width: isExpanded
            ? "var(--sidebar-expanded-width)"
            : "var(--sidebar-collapsed-width)",
          zIndex: 1001,
        }}
      >
        <div
          className={`d-flex align-items-center p-4 border-bottom border-gray-700 ${
            !isExpanded ? "justify-content-center" : "justify-content-between"
          }`}
        >
          <div className="d-flex align-items-center">
            {/* <button
              onClick={handleToggle}
              className="btn p-2 rounded-lg text-white hover-lift d-flex align-items-center justify-content-center"
              style={{
                backgroundColor: "transparent",
                border: "none",
                transition: "all 0.2s ease",
                width: "40px",
                height: "40px",
              }}
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            > */}

            <img
              src={logo}
              alt="SFCS Logo"
              className="w-full h-full object-contain p-1"
              onClick={handleToggle}
              style={{ height: 50, width: 50 }}
            />

            {/* </button> */}
            {isExpanded && (
              <span
                className="fw-bold text-lg text-white ms-3 animate-fade-in"
                style={{ fontSize: "25px" }}
              >
                SFCS
              </span>
            )}
          </div>
        </div>

        <nav className="mt-4 px-2">{menuItems.map(createMenuItem)}</nav>
      </div>

      {/* Submenu Panel - Now appears on LEFT */}
      {activeSubmenu && isExpanded && (
        <div
          className="submenu-panel animate-slide-in position-fixed top-0 bottom-0 d-lg-block bg-gray-900"
          style={{
            left: "var(--sidebar-expanded-width)",
            width: "var(--submenu-width)",
            zIndex: 1000,
            borderRight: "1px solid var(--gray-700)",
          }}
        >
          <div className="p-4 h-100 overflow-auto">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div className="d-flex align-items-center">
                <div className="w-8 h-8 bg-gradient-teal rounded-lg d-flex align-items-center justify-content-center me-3">
                  <FileText size={18} className="text-white" />
                </div>
                <h2 className="h5 fw-semibold text-white mb-0">
                  {
                    menuItems.find((item) => item.id === activeSubmenu)?.submenu
                      ?.title
                  }
                </h2>
              </div>
              <button
                onClick={closeSubmenu}
                className="btn p-2 rounded-lg text-white hover-lift"
                style={{
                  backgroundColor: "transparent",
                  border: "none",
                  transition: "all 0.2s ease",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              {
                menuItems.find((item) => item.id === activeSubmenu)?.submenu
                  ?.description
              }
            </p>

            <div className="mb-4">
              <a
                className="text-teal-400 text-sm text-decoration-none d-flex align-items-center"
                style={{ transition: "all 0.2s ease" }}
                onMouseEnter={(e) => {
                  e.target.style.color = "var(--teal-500)";
                  const chevron = e.target.querySelector(".chevron");
                  if (chevron) chevron.style.transform = "translateX(0.25rem)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "var(--teal-400)";
                  const chevron = e.target.querySelector(".chevron");
                  if (chevron) chevron.style.transform = "translateX(0)";
                }}
              >
                <span>
                  {
                    menuItems.find((item) => item.id === activeSubmenu)?.submenu
                      ?.exploreLink
                  }
                </span>
                <ChevronRight
                  size={14}
                  className="ms-2 chevron"
                  style={{ transition: "transform 0.2s ease" }}
                />
              </a>
            </div>

            <div className="mb-4">
              <h3 className="text-xs fw-semibold text-gray-400 mb-3 uppercase tracking-wider">
                PAGES
              </h3>
              <div className="space-y-1">
                {menuItems
                  .find((item) => item.id === activeSubmenu)
                  ?.submenu?.pages?.map(createSubmenuPage)}
              </div>
            </div>

            <div>
              <h3 className="text-xs fw-semibold text-gray-400 mb-3 uppercase tracking-wider">
                ACTIONS
              </h3>
              <div className="space-y-1">
                {menuItems
                  .find((item) => item.id === activeSubmenu)
                  ?.submenu?.actions?.map(createSubmenuAction)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className="flex-fill overflow-auto bg-gradient-primary"
        style={{
          marginLeft:
            activeSubmenu && isExpanded
              ? "calc(var(--sidebar-expanded-width) + var(--submenu-width))"
              : isExpanded
              ? "var(--sidebar-expanded-width)"
              : "var(--sidebar-collapsed-width)",
          transition: "margin-left 0.3s ease",
        }}
      ></div>
    </div>
  );
};

export default Sidebar;
