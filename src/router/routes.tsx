import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../auth/ProtctedRoute";
import { Login } from "../pages/Login";
import { Dashboard } from "../pages/Dashboard";
import { EventList } from "../pages/Events/EventList";
import { CreateEvent } from "../pages/Events/CreateEvent";
import { EditEvent } from "../pages/Events/EditEvent";
import { Profile } from "../pages/Alumni/Profile";
import { NewsList } from "../pages/News/NewsList";
import { CreateNews } from "../pages/News/CreateNews";
import { PostList } from "../pages/Posts/PostList";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/", element: <Login /> },

  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "events", element: <EventList /> },
      { path: "alumni/profile", element: <Profile /> },
      { path: "news", element: <NewsList /> },
      { path: "posts", element: <PostList /> },
    ],
  },

  {
    element: <ProtectedRoute roles={["Admin", "Faculty", "Alumni"]} />,
    children: [
      { path: "news/create", element: <CreateNews /> },
      { path: "events/create", element: <CreateEvent /> },
      { path: "events/edit/:id", element: <EditEvent /> },
    ],
  },
]);
