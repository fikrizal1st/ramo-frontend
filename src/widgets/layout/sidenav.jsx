import PropTypes from "prop-types";
import { Link, NavLink, useLocation } from "react-router-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  Avatar,
  Button,
  IconButton,
  Typography,
} from "@material-tailwind/react";
import { useMaterialTailwindController, setOpenSidenav } from "@/context";

export function Sidenav({ brandImg, brandName, routes }) {
  const [controller, dispatch] = useMaterialTailwindController();
  const { sidenavColor, sidenavType, openSidenav } = controller;
  const { pathname } = useLocation();
  const sidenavTypes = {
    dark: "bg-gradient-to-br from-[#1F2A44] to-[#151E33]",
    white: "bg-white shadow-sm",
    transparent: "bg-transparent",
  };

  return (
    <aside
      className={`${sidenavTypes[sidenavType]} ${
        openSidenav ? "translate-x-0" : "-translate-x-80"
      } fixed inset-0 z-50 my-4 ml-4 h-[calc(100vh-32px)] w-72 rounded-xl transition-transform duration-300 xl:translate-x-0 border border-blue-gray-100`}
    >
      <div
        className={`relative`}
      >
        <Link to="/" className="flex h-20 items-center justify-center px-8">
          <img
            src={brandImg}
            alt={brandName}
            className="h-10 w-full object-contain"
          />
        </Link>
        <IconButton
          variant="text"
          color="white"
          size="sm"
          ripple={false}
          className="absolute right-0 top-0 grid rounded-br-none rounded-tl-none xl:hidden"
          onClick={() => setOpenSidenav(dispatch, false)}
        >
          <XMarkIcon strokeWidth={2.5} className="h-5 w-5 text-white" />
        </IconButton>
      </div>
      <div className="m-4">
        {routes.map(({ layout, title, pages }, key) => (
          <ul key={key} className="mb-4 flex flex-col gap-1">
            {title && (
              <li className="mx-3.5 mt-4 mb-2">
                <Typography
                  variant="small"
                  color={sidenavType === "dark" ? "white" : "blue-gray"}
                  className="font-black uppercase opacity-75"
                >
                  {title}
                </Typography>
              </li>
            )}
            {pages.map(({ icon, name, path, hidden, submenu }) => {
              if (hidden) return null;

              const parentPath = `/${layout}${path}`;
              const isSubmenuActive = submenu?.some(({ activePathPrefix }) =>
                pathname.startsWith(activePathPrefix)
              );

              return (
                <li key={name}>
                  <NavLink to={parentPath}>
                    {({ isActive }) => {
                      const isActiveSection = isActive || isSubmenuActive;
                      return (
                        <Button
                          variant={isActiveSection ? "gradient" : "text"}
                          color={
                            isActiveSection
                              ? sidenavColor
                              : sidenavType === "dark"
                              ? "white"
                              : "blue-gray"
                          }
                          style={
                            isActiveSection
                              ? { backgroundColor: "#FDCE2D", color: "#1F2A44" }
                              : undefined
                          }
                          className="flex items-center gap-4 px-4 capitalize"
                          fullWidth
                        >
                          {icon}
                          <Typography
                            color="inherit"
                            className="font-medium capitalize"
                          >
                            {name}
                          </Typography>
                        </Button>
                      );
                    }}
                  </NavLink>
                  {submenu?.length > 0 &&
                    isSubmenuActive && (
                      <ul className="ml-8 mt-1 flex flex-col gap-1 border-l border-white/20 pl-3">
                        {submenu.map(
                        ({ icon: submenuIcon, name: submenuName, path: submenuPath, activePathPrefix }) => {
                            const isSubmenuItemActive =
                              pathname.startsWith(activePathPrefix);
                            return (
                              <li key={submenuName}>
                                <Link
                                  to={submenuPath}
                                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors ${
                                    isSubmenuItemActive
                                      ? "bg-[#FDCE2D] text-[#1F2A44]"
                                      : sidenavType === "dark"
                                      ? "text-white/80 hover:bg-white/10"
                                      : "text-blue-gray-700 hover:bg-blue-gray-50"
                                  }`}
                                  aria-current={
                                    isSubmenuItemActive ? "page" : undefined
                                  }
                                >
                                  {submenuIcon}
                                  {submenuName}
                                </Link>
                              </li>
                            );
                          }
                        )}
                      </ul>
                    )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </aside>
  );
}

Sidenav.defaultProps = {
  brandImg: "/img/logo-ramo.png",
  brandName: "Ramo",
};

Sidenav.propTypes = {
  brandImg: PropTypes.string,
  brandName: PropTypes.string,
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
};

Sidenav.displayName = "/src/widgets/layout/sidnave.jsx";

export default Sidenav;
