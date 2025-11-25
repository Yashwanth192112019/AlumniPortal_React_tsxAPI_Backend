import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../auth/ProtctedRoute";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { Dashboard } from "../pages/Dashboard";
import { EventList } from "../pages/Events/EventList";
import { CreateEvent } from "../pages/Events/CreateEvent";
import { EditEvent } from "../pages/Events/EditEvent";
import { Profile } from "../pages/Alumni/Profile";
import { EditUserProfile } from "../pages/Alumni/EditUserProfile";
import { CreateAlumniProfile } from "../pages/Alumni/CreateAlumniProfile";
import { UpdateAlumniProfile } from "../pages/Alumni/UpdateAlumniProfile";
import { AlumniList } from "../pages/Alumni/AlumniList";
import { NewsList } from "../pages/News/NewsList";
import { CreateNews } from "../pages/News/CreateNews";
import { PostList } from "../pages/Posts/PostList";
import { ConnectionList } from "../pages/Connections/ConnectionList";
import { ChatWindow } from "../pages/Messages/ChatWindow";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/", element: <Login /> },

  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "events", element: <EventList /> },
      { path: "profile", element: <Profile /> },
      { path: "profile/edit", element: <EditUserProfile /> },
      { path: "alumni/profile", element: <Profile /> },
      { path: "alumni/create-profile", element: <CreateAlumniProfile /> },
      { path: "alumni/update-profile/:id", element: <UpdateAlumniProfile /> },
      { path: "alumni", element: <AlumniList /> },
      { path: "news", element: <NewsList /> },
      { path: "posts", element: <PostList /> },
      { path: "messages/:userId", element: <ChatWindow /> },
      { path: "connections", element: <ConnectionList /> },
    ],
  },

  {
    element: <ProtectedRoute roles={["Admin", "Faculty"]} />,
    children: [
      { path: "news/create", element: <CreateNews /> },
    ],
  },
  {
    element: <ProtectedRoute roles={["Admin", "Faculty", "Alumni"]} />,
    children: [
      { path: "events/create", element: <CreateEvent /> },
      { path: "events/edit/:id", element: <EditEvent /> },
    ],
  },
]);