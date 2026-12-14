import {
  Squares2X2Icon,
  UserCircleIcon,
  TableCellsIcon,
  VideoCameraIcon,
  ChartBarIcon,
  InformationCircleIcon,
  ChatBubbleLeftRightIcon,
  ServerStackIcon,
  RectangleStackIcon,
  SparklesIcon,
} from "@heroicons/react/24/solid";
import { Home, Profile, Tables, CommentMonitoring, TrendRadar, CommentList, Notifications, Users, MyContent } from "@/pages/dashboard";
import { SignIn, SignUp } from "@/pages/auth";

const icon = {
  className: "w-5 h-5 text-inherit",
};

export const routes = [
  {
    layout: "dashboard",
    pages: [
      {
        icon: <Squares2X2Icon {...icon} />,
        name: "dashboard",
        path: "/home",
        element: <Home />,
      },
      {
        icon: <ChartBarIcon {...icon} />,
        name: "trend radar",
        path: "/trend-radar",
        element: <TrendRadar />,
      },
      {
        icon: <VideoCameraIcon {...icon} />,
        name: "content monitoring",
        path: "/comment-monitoring",
        element: <CommentMonitoring />,
        submenu: [
          {
            icon: <ChatBubbleLeftRightIcon {...icon} />,
            name: "Comment Monitoring",
            path: "/dashboard/comment-monitoring",
            activePathPrefix: "/dashboard/comment-list/",
          },
        ],
      },
      {
        icon: <SparklesIcon {...icon} />,
        name: "my content",
        path: "/my-content",
        element: <MyContent />,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "profile",
        path: "/profile",
        element: <Profile />,
        hidden: true,
      },
      {
        icon: <TableCellsIcon {...icon} />,
        name: "tables",
        path: "/tables",
        element: <Tables />,
        hidden: true,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "users",
        path: "/users",
        element: <Users />,
      },
      {
        icon: <InformationCircleIcon {...icon} />,
        name: "notifications",
        path: "/notifications",
        element: <Notifications />,
        hidden: true,
      },
      {
        name: "comment list",
        path: "/comment-list/:videoId",
        element: <CommentList />,
        hidden: true,
      },
    ],
  },
  {
    title: "",
    layout: "auth",
    hidden: true,
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "sign in",
        path: "/sign-in",
        element: <SignIn />,
        hidden: true,
      },
      {
        icon: <RectangleStackIcon {...icon} />,
        name: "sign up",
        path: "/sign-up",
        element: <SignUp />,
        hidden: true,
      },
    ],
  },
];

export default routes;
