import { createBrowserRouter, Navigate } from "react-router-dom";
import PageShell from "./components/layout/PageShell";
import AiTutorPage from "./pages/AiTutorPage";
import BridgeLabPage from "./pages/BridgeLabPage";
import CoursePage from "./pages/CoursePage";
import ForceExperimentPage from "./pages/ForceExperimentPage";
import HomePage from "./pages/HomePage";
import LessonDetailPage from "./pages/LessonDetailPage";
import MaterialsPage from "./pages/MaterialsPage";
import QuizPage from "./pages/QuizPage";
import RepairLabPage from "./pages/RepairLabPage";
import ReportPage from "./pages/ReportPage";
import RouteErrorPage from "./pages/RouteErrorPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PageShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "course", element: <CoursePage /> },
      { path: "lessons/zhaozhou-structure", element: <BridgeLabPage /> },
      { path: "lessons/:id", element: <LessonDetailPage /> },
      {
        path: "lesson/intro",
        element: <Navigate to="/lessons/intro" replace />,
      },
      {
        path: "lesson/structure",
        element: <Navigate to="/lessons/structure" replace />,
      },
      { path: "bridge/zhaozhou", element: <BridgeLabPage /> },
      { path: "lab/structure", element: <BridgeLabPage /> },
      { path: "lab/force", element: <ForceExperimentPage /> },
      { path: "lessons/force-visualization", element: <ForceExperimentPage /> },
      { path: "experiment/force", element: <ForceExperimentPage /> },
      { path: "ai-tutor", element: <AiTutorPage /> },
      { path: "lab/repair", element: <RepairLabPage /> },
      { path: "repair-lab", element: <RepairLabPage /> },
      { path: "quiz", element: <QuizPage /> },
      { path: "lessons/assessment", element: <QuizPage /> },
      { path: "report", element: <ReportPage /> },
      { path: "materials", element: <MaterialsPage /> },
      { path: "demo", element: <Navigate to="/course" replace /> },
      { path: "*", element: <Navigate to="/course" replace /> },
    ],
  },
]);
