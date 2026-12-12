import { Route, Routes } from "react-router-dom";
import Layout from "./shell/Layout";
import Landing from "./pages/Landing";
import ServicePage from "./pages/ServicePage";
import NotFound from "./pages/NotFound";

// "/" is the gate; every service world lives at "/:slug" (see services/registry).
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path=":slug" element={<ServicePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
